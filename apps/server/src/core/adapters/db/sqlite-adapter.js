/**
 * SQLite Adapter using Node 22+ built-in node:sqlite.
 */

import { DatabaseSync } from 'node:sqlite';
import { createLogger } from '../../logger/index.js';

const log = createLogger({ app: 'server', module: 'db-sqlite' });

export class SqliteAdapter {
  #db;
  #path;

  constructor(path = './.data/app.db') {
    this.#path = path;
    this.#db = null;
  }

  async init() {
    const { mkdir } = await import('node:fs/promises');
    const { dirname } = await import('node:path');
    try { await mkdir(dirname(this.#path), { recursive: true }); } catch { /* exists */ }
    this.#db = new DatabaseSync(this.#path);
    this.#db.exec('PRAGMA journal_mode=WAL');
    this.#db.exec('PRAGMA foreign_keys=ON');
    // PERF-006: Auto-checkpoint WAL every 1000 pages to prevent unbounded growth
    this.#db.exec('PRAGMA wal_autocheckpoint=1000');
    log.info('SQLite adapter initialized', { path: this.#path });
  }

  query(sql, params = []) {
    const stmt = this.#db.prepare(sql);
    return stmt.all(...params);
  }

  run(sql, params = []) {
    const stmt = this.#db.prepare(sql);
    const result = stmt.run(...params);
    return { changes: result.changes, lastInsertId: Number(result.lastInsertRowid) || undefined };
  }

  async transaction(fn) {
    this.#db.exec('BEGIN');
    try {
      const result = await fn(this);
      this.#db.exec('COMMIT');
      return result;
    } catch (err) {
      this.#db.exec('ROLLBACK');
      throw err;
    }
  }
}