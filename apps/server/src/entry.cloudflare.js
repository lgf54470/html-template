/**
 * entry.cloudflare.js —— Cloudflare Workers 薄适配层（ARCHITECTURE.md § 8）。
 *
 * D1 binding 原生可用（env.DB），数据库适配器通过 env 提供者延迟读取，
 * 兼容 Workers 每请求 env 不同的特性。
 */

import { createApp } from './app.js';
import { createDbAdapter } from './core/adapters/db/index.js';
import { createLogger } from './core/logger/index.js';

const logger = createLogger({ app: 'server', module: 'entry' });

/** 每请求更新当前 env（db 适配器通过闭包读取）。 */
let currentEnv = {};

const app = createApp({
  db: createDbAdapter(() => currentEnv, { logger }),
  env: () => currentEnv,
  logger,
});

export default {
  async fetch(req, env, ctx) {
    currentEnv = { ...env, __platform: 'cloudflare' };
    return app.fetch(req, currentEnv, ctx);
  },
};
