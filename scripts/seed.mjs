#!/usr/bin/env node
/**
 * scripts/seed.mjs —— 种子数据（ARCHITECTURE.md § 6.3）。
 *
 * 写入默认 app_settings：
 * - settings:display → { locale, theme }（语言与主题默认值）
 *
 * 注意：网关密码哈希不写入数据库，仅从环境变量 AUTH_PASSWORD_HASH 读取。
 *       未配置时 app.js 在内存中生成 admin 的开发默认哈希并 warn。
 *       密码哈希永不入库，避免 DB 与 .env 不一致导致登录失败。
 *
 * 幂等：已存在的 key 不覆盖。先应用迁移（保证表存在）。
 */

import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { SqliteAdapter } from '../apps/server/src/core/adapters/db/sqlite.adapter.js';
import { createLogger } from '../apps/server/src/core/logger/index.js';
import { applyMigrations } from './migrate.mjs';
import { loadDotEnv } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_LOCALE = process.env.DEFAULT_LOCALE ?? 'zh-CN';

export async function seedSettings({ adapter, logger, env = process.env } = {}) {
  logger ??= createLogger({ app: 'server', module: 'seed' });

  await applyMigrations(adapter, { logger });

  const existing = await adapter.query('SELECT key FROM app_settings');
  const keys = new Set(existing.map((r) => r.key));

  if (!keys.has('settings:display')) {
    await adapter.run(
      'INSERT INTO app_settings (key, value, is_encrypted, updated_at) VALUES (?, ?, 0, ?)',
      ['settings:display', JSON.stringify({ locale: DEFAULT_LOCALE, theme: 'system' }), Date.now()],
    );
    logger.info('seeded settings:display', { locale: DEFAULT_LOCALE });
  }

  return { seeded: true };
}

// CLI 入口
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  loadDotEnv();
  const logger = createLogger({ app: 'server', module: 'seed' });
  const adapter = new SqliteAdapter(process.env.SQLITE_PATH);
  try {
    await seedSettings({ adapter, logger });
    adapter.close();
    logger.info('seed done');
  } catch (err) {
    logger.fatal('seed failed', err);
    adapter.close();
    process.exit(1);
  }
}