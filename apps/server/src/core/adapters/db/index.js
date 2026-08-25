/**
 * core/adapters/db/index.js —— 统一 DB Adapter 工厂（ARCHITECTURE.md § 6.3）。
 *
 * 环境自动选择（DATABASE_DRIVER=auto）：
 *   1. 存在 env.DB（Cloudflare D1 binding）        → D1Adapter
 *   2. 存在 TURSO_DATABASE_URL + TURSO_AUTH_TOKEN  → TursoAdapter
 *   3. 否则（本地开发 / 未配置远程库）               → SqliteAdapter（SQLITE_PATH）
 *
 * env 兼容“普通对象”与“函数提供者”（Workers 每请求 env 不同）。
 */

import { SqliteAdapter } from './sqlite.adapter.js';
import { D1Adapter } from './d1.adapter.js';
import { TursoAdapter } from './turso.adapter.js';
import { readEnv } from '../platform/index.js';

const DRIVERS = ['auto', 'sqlite', 'd1', 'turso'];

/**
 * @param {Record<string, unknown>|(() => Record<string, unknown>)} env
 * @param {{ path?: string; logger?: { warn: Function } }} [opts]
 * @returns {import('../../../../../../packages/contracts/types/index.js').DbAdapter}
 */
export function createDbAdapter(env, opts = {}) {
  const logger = opts.logger ?? { warn: () => {} };
  const envObj = readEnv(env);
  let driver = String(envObj.DATABASE_DRIVER ?? 'auto').toLowerCase();
  if (!DRIVERS.includes(driver)) {
    logger.warn(`unknown DATABASE_DRIVER "${driver}", falling back to auto`, { driver });
    driver = 'auto';
  }

  if (driver === 'd1') return new D1Adapter(() => readEnv(env));
  if (driver === 'turso') return new TursoAdapter(() => readEnv(env));

  if (driver === 'auto') {
    if (envObj.DB) return new D1Adapter(() => readEnv(env));
    if (envObj.TURSO_DATABASE_URL && envObj.TURSO_AUTH_TOKEN) return new TursoAdapter(() => readEnv(env));
  }

  const path = opts.path ?? envObj.SQLITE_PATH ?? './.data/app.db';
  return new SqliteAdapter(path);
}
