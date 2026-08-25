/**
 * 测试共享工具：内存 SQLite + 迁移 + 空日志器。
 * 服务单测用真实 repository + 内存库（不连外部数据库），行为最接近真实。
 */

import { SqliteAdapter } from '../../src/core/adapters/db/sqlite.adapter.js';
import { applyMigrations } from '../../../../scripts/migrate.mjs';
import { createNullLogger } from '../../src/core/logger/index.js';

export const nullLogger = createNullLogger();

/** 创建已应用迁移的内存 SQLite 适配器。 */
export async function createMemoryDb() {
  const db = new SqliteAdapter(':memory:');
  await applyMigrations(db, { logger: nullLogger });
  return db;
}
