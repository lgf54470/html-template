/**
 * Notes repository — all database access for notes module.
 */

import { getDb } from '../../core/adapters/db/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'notes' });

export async function listNotes(cursor, limit = 20) {
  const db = await getDb();
  if (cursor) {
    return db.query(
      'SELECT id, title, substr(content, 1, 100) as snippet, created_at, updated_at FROM notes_data WHERE created_at < ? ORDER BY created_at DESC LIMIT ?',
      [cursor, limit + 1]
    );
  }
  return db.query(
    'SELECT id, title, substr(content, 1, 100) as snippet, created_at, updated_at FROM notes_data ORDER BY created_at DESC LIMIT ?',
    [limit + 1]
  );
}

export async function getNoteById(id) {
  const db = await getDb();
  const rows = await db.query('SELECT * FROM notes_data WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function createNote({ title, content }) {
  const db = await getDb();
  const now = Math.floor(Date.now() / 1000);
  const result = await db.run(
    'INSERT INTO notes_data (title, content, created_at, updated_at) VALUES (?, ?, ?, ?)',
    [title, content, now, now]
  );
  return { id: result.lastInsertId, title, content, created_at: now, updated_at: now };
}

export async function updateNote(id, { title, content }) {
  const db = await getDb();
  const now = Math.floor(Date.now() / 1000);
  await db.run(
    'UPDATE notes_data SET title = COALESCE(?, title), content = COALESCE(?, content), updated_at = ? WHERE id = ?',
    [title, content, now, id]
  );
}

export async function deleteNote(id) {
  const db = await getDb();
  await db.run('DELETE FROM notes_data WHERE id = ?', [id]);
}