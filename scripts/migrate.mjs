#!/usr/bin/env node
/**
 * scripts/migrate.mjs —— 迁移执行器（ARCHITECTURE.md § 8.2）。
 *
 * - 读取 db/migrations/*.sql（按编号升序），在 schema_migrations 表中记录已应用版本；
 * - 每个迁移文件在独立事务中执行（部分失败回滚该文件）；
 * - 本地/测试用 SQLite；Turso/D1 的线上 schema 由对应平台 CLI 应用（见 docs/deploy/）。
 *
 * 也导出 applyMigrations(adapter, { migrationsDir }) 供集成测试（内存 SQLite）复用。
 */

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SqliteAdapter } from '../apps/server/src/core/adapters/db/sqlite.adapter.js';
import { createLogger } from '../apps/server/src/core/logger/index.js';
import { loadDotEnv } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DEFAULT_MIGRATIONS_DIR = path.join(ROOT, 'db/migrations');

/**
 * 应用全部未执行的迁移。
 * @param {import('../apps/server/src/core/adapters/db/sqlite.adapter.js').SqliteAdapter} adapter
 * @param {{ migrationsDir?: string; logger?: object }} [opts]
 * @returns {Promise<string[]>} 本次应用的迁移文件名列表
 */
export async function applyMigrations(adapter, { migrationsDir = DEFAULT_MIGRATIONS_DIR, logger = createLogger({ app: 'server', module: 'migrate' }) } = {}) {
  await adapter.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)',
  );

  let files;
  try {
    files = readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
  } catch {
    logger.warn('migrations dir not found', { dir: migrationsDir });
    return [];
  }

  const appliedRows = await adapter.query('SELECT version FROM schema_migrations');
  const applied = new Set(appliedRows.map((r) => r.version));
  const pending = files.filter((f) => !applied.has(f));

  for (const file of pending) {
    const sql = readFileSync(path.join(migrationsDir, file), 'utf8');
    await adapter.transaction(async (tx) => {
      await tx.exec(sql);
      await tx.run('INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)', [file, Date.now()]);
    });
    logger.info('migration applied', { file });
  }
  if (pending.length === 0) logger.debug('no pending migrations');
  return pending;
}

// CLI 入口
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loadDotEnv();
  const logger = createLogger({ app: 'server', module: 'migrate' });
  const adapter = new SqliteAdapter(process.env.SQLITE_PATH);
  try {
    await applyMigrations(adapter, { logger });
    adapter.close();
    logger.info('migrate done');
  } catch (err) {
    logger.fatal('migrate failed', err);
    adapter.close();
    process.exit(1);
  }
}
