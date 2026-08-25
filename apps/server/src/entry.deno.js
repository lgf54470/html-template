/**
 * entry.deno.js —— Deno Deploy 薄适配层（ARCHITECTURE.md § 8）。
 *
 * Deno 原生 Fetch-compatible serve；默认数据库走 Turso（无状态部署）。
 * 本文件仅在 Deno 运行时执行（Deno.serve / Deno.env 为 Deno 全局 API）。
 */

// @ts-ignore Deno 全局
import { createApp } from './app.js';
import { createDbAdapter } from './core/adapters/db/index.js';
import { createLogger } from './core/logger/index.js';

const logger = createLogger({ app: 'server', module: 'entry' });

// @ts-ignore Deno 全局
const env = { ...Deno.env.toObject(), __platform: 'deno' };
const app = createApp({ db: createDbAdapter(() => env, { logger }), env, logger });

// @ts-ignore Deno 全局
Deno.serve((req) => app.fetch(req, env));
