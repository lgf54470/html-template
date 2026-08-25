/**
 * core/adapters/db/sqlite.adapter.js —— 本地开发默认数据库（Node 22+ 内置 node:sqlite）。
 *
 * node:sqlite 是同步 API，这里包成统一异步接口（DbAdapter）。
 * 支持真实事务（BEGIN IMMEDIATE / COMMIT / ROLLBACK）。
 */

import { DatabaseSync } from 'node:sqlite';

export class SqliteAdapter {
  /**
   * @param {string} [path] 文件路径或 ':memory:'，默认读取 SQLITE_PATH / ./.data/app.db
   */
  constructor(path) {
    this.path = path ?? process.env.SQLITE_PATH ?? './.data/app.db';
    this.db = new DatabaseSync(this.path);
    // 外键约束：关联表删除级联依赖它
    this.db.exec('PRAGMA foreign_keys = ON');
    this.db.exec('PRAGMA journal_mode = WAL');
  }

  /**
   * @param {string} sql
   * @param {unknown[]} params
   * @returns {Promise<object[]>}
   */
  async query(sql, params = []) {
    return this.db.prepare(sql).all(...params);
  }

  /**
   * @param {string} sql
   * @param {unknown[]} params
   * @returns {Promise<{ changes: number; lastInsertId?: number }>}
   */
  async run(sql, params = []) {
    const result = this.db.prepare(sql).run(...params);
    return { changes: Number(result.changes ?? 0), lastInsertId: Number(result.lastInsertRowid ?? 0) };
  }

  /**
   * 真实事务（SQLite 支持）。
   * @template T
   * @param {(tx: SqliteAdapter) => Promise<T>} fn
   * @returns {Promise<T>}
   */
  async transaction(fn) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = await fn(this);
      this.db.exec('COMMIT');
      return result;
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
  }

  /** 执行 DDL / 批量脚本（迁移用）。 */
  async exec(sql) {
    return this.db.exec(sql);
  }

  close() {
    this.db.close();
  }
}
