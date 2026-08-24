/**
 * Settings repository — all database access for app_settings table.
 */

import { getDb } from '../../core/adapters/db/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'settings' });

export async function findAll() {
  const db = await getDb();
  return db.query('SELECT key, value, is_encrypted, updated_at FROM app_settings ORDER BY key');
}

export async function findByKey(key) {
  const db = await getDb();
  const rows = await db.query('SELECT key, value, is_encrypted, updated_at FROM app_settings WHERE key = ?', [key]);
  return rows[0] || null;
}

export async function upsert(key, value, isEncrypted = 0) {
  const db = await getDb();
  const now = Math.floor(Date.now() / 1000);
  await db.run(
    `INSERT INTO app_settings (key, value, is_encrypted, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, is_encrypted = excluded.is_encrypted, updated_at = excluded.updated_at`,
    [key, value, isEncrypted ? 1 : 0, now]
  );
  return { key, value, is_encrypted: isEncrypted, updated_at: now };
}

export async function remove(key) {
  const db = await getDb();
  await db.run('DELETE FROM app_settings WHERE key = ?', [key]);
}