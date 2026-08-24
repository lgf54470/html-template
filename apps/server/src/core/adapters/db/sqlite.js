import { dirname } from 'node:path';
import { mkdirSync } from 'node:fs';

export class SqliteAdapter {
  constructor(path = './.data/app.db', Database = globalThis.DatabaseSync) {
    if (!Database) throw new Error('node:sqlite is unavailable; Node.js 22 or newer is required');
    mkdirSync(dirname(path), { recursive: true });
    this.database = new Database(path);
  }

  async query(sql, params = []) {
    return this.database.prepare(sql).all(...params);
  }

  async run(sql, params = []) {
    const result = this.database.prepare(sql).run(...params);
    return { changes: result.changes, lastInsertId: result.lastInsertRowid };
  }

  async transaction(fn) {
    this.database.exec('BEGIN');
    try {
      const result = await fn(this);
      this.database.exec('COMMIT');
      return result;
    } catch (error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }

  close() {
    this.database.close();
  }
}
