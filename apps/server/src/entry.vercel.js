/**
 * entry.vercel.js —— Vercel Edge Functions 薄适配层（ARCHITECTURE.md § 8）。
 *
 * hono/vercel 属于 hono 包自身的子路径导出，非额外依赖。
 * 默认数据库走 Turso（无状态部署），env 从 process.env 读取。
 */

import { handle } from 'hono/vercel';
import { createApp } from './app.js';
import { createDbAdapter } from './core/adapters/db/index.js';
import { createLogger } from './core/logger/index.js';

export const config = { runtime: 'edge' };

const logger = createLogger({ app: 'server', module: 'entry' });

const env = { ...process.env, __platform: 'vercel' };
const app = createApp({ db: createDbAdapter(() => env, { logger }), env, logger });

export default handle(app);
