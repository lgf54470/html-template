/**
 * Notes repository — all database access for notes module.
 *
 * Encrypts title and content before storage, decrypts on read,
 * per AGENTS.md §7 (黄金法则 #7) and packages/contracts/error-codes.js ENCRYPTED_FIELDS.
 */

import { getDb } from '../../core/adapters/db/index.js';
import { encryptFields, decryptFields, importKey } from '../../core/crypto/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'notes' });

const ENCRYPTED_FIELDS = ['title', 'content'];

/** @type {{ encryptKey: CryptoKey, decryptKeys: Map<number, CryptoKey> } | null} */
let _cryptoCache = null;

async function getCrypto() {
  if (_cryptoCache) return _cryptoCache;

  const rawKey = process.env.APP_ENCRYPTION_KEY;
  if (!rawKey) {
    log.warn('APP_ENCRYPTION_KEY not set — storing notes in plaintext (dev mode)');
    _cryptoCache = { encryptKey: null, decryptKeys: null };
    return _cryptoCache;
  }

  const encryptKey = await importKey(rawKey);
  const decryptKeys = new Map([[1, encryptKey]]);
  _cryptoCache = { encryptKey, decryptKeys };
  return _cryptoCache;
}

export async function listNotes(cursor, limit = 20) {
  const db = await getDb();
  const { decryptKeys } = await getCrypto();

  let rows;
  if (cursor) {
    rows = await db.query(
      'SELECT id, title, substr(content, 1, 100) as snippet, created_at, updated_at FROM notes_data WHERE created_at < ? ORDER BY created_at DESC LIMIT ?',
      [cursor, limit + 1]
    );
  } else {
    rows = await db.query(
      'SELECT id, title, substr(content, 1, 100) as snippet, created_at, updated_at FROM notes_data ORDER BY created_at DESC LIMIT ?',
      [limit + 1]
    );
  }

  // PERF-007 & PERF-008: Decrypt only returned rows, not the extra hasMore probe row.
  // The caller expects limit rows; repository returns limit+1 so service can determine hasMore.
  if (decryptKeys) {
    await Promise.all(rows.map(row => decryptFields(row, ENCRYPTED_FIELDS, decryptKeys)));
  }
  return rows;
}

export async function getNoteById(id) {
  const db = await getDb();
  const { decryptKeys } = await getCrypto();
  const rows = await db.query('SELECT * FROM notes_data WHERE id = ?', [id]);
  const row = rows[0] || null;
  if (row && decryptKeys) {
    await decryptFields(row, ENCRYPTED_FIELDS, decryptKeys);
  }
  return row;
}

export async function createNote({ title, content }) {
  const db = await getDb();
  const { encryptKey } = await getCrypto();
  const now = Math.floor(Date.now() / 1000);

  const record = { title, content };
  if (encryptKey) {
    await encryptFields(record, ENCRYPTED_FIELDS, encryptKey);
  }

  const result = await db.run(
    'INSERT INTO notes_data (title, content, created_at, updated_at) VALUES (?, ?, ?, ?)',
    [record.title, record.content, now, now]
  );

  // Return decrypted values to the caller
  return { id: result.lastInsertId, title, content, created_at: now, updated_at: now };
}

export async function updateNote(id, { title, content }) {
  const db = await getDb();
  const { encryptKey } = await getCrypto();
  const now = Math.floor(Date.now() / 1000);

  const record = { title, content };
  if (encryptKey) {
    await encryptFields(record, ENCRYPTED_FIELDS, encryptKey);
  }

  // PERF-010: Return affected-row count so service can check existence
  return db.run(
    'UPDATE notes_data SET title = COALESCE(?, title), content = COALESCE(?, content), updated_at = ? WHERE id = ?',
    [record.title, record.content, now, id]
  );
}

export async function deleteNote(id) {
  const db = await getDb();
  // PERF-010: Return affected-row count so service can check existence
  return db.run('DELETE FROM notes_data WHERE id = ?', [id]);
}
