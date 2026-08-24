/**
 * DB Adapter factory — auto-detects platform and returns the appropriate adapter.
 *
 * Selection logic (DATABASE_DRIVER=auto):
 *   1. env.DB (Cloudflare D1 binding) → D1Adapter
 *   2. TURSO_DATABASE_URL + TURSO_AUTH_TOKEN → TursoAdapter
 *   3. Otherwise → SqliteAdapter (local SQLITE_PATH)
 */

import { SqliteAdapter } from './sqlite-adapter.js';
import { D1Adapter } from './d1-adapter.js';
import { TursoAdapter } from './turso-adapter.js';
import { createLogger } from '../../logger/index.js';

const log = createLogger({ app: 'server', module: 'db' });

let _adapter = null;

/**
 * Get the database adapter, initializing it if needed.
 * @param {object} [env] Platform environment (Cloudflare env, Deno env, or process.env)
 * @returns {Promise<import('./types').DbAdapter>}
 */
export async function getDb(env = {}) {
  if (_adapter) return _adapter;

  const driver = env.DATABASE_DRIVER || process.env.DATABASE_DRIVER || 'auto';
  log.info('initializing database adapter', { driver });

  if (driver === 'd1' || (driver === 'auto' && env.DB)) {
    _adapter = new D1Adapter(env.DB);
  } else if (driver === 'turso' || (driver === 'auto' && env.TURSO_DATABASE_URL && env.TURSO_AUTH_TOKEN)) {
    const url = env.TURSO_DATABASE_URL || process.env.TURSO_DATABASE_URL;
    const token = env.TURSO_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN;
    _adapter = new TursoAdapter(url, token);
  } else {
    const path = env.SQLITE_PATH || process.env.SQLITE_PATH || './.data/app.db';
    _adapter = new SqliteAdapter(path);
  }

  await _adapter.init();
  return _adapter;
}

/**
 * Reset the singleton adapter (for testing).
 */
export function resetDb() {
  _adapter = null;
}