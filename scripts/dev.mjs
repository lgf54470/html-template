#!/usr/bin/env node
/**
 * scripts/dev.mjs —— 本地开发服务器（单进程：API + 静态资源同源）。
 *
 * - 启动时自动应用迁移并幂等写入种子数据（settings:display / 密码哈希）；
 * - /api/* 与 /api/health 走 Hono app；其余请求按仓库根目录提供静态资源；
 * - 同源部署消除 CORS，E2E 也直接跑在这个进程上。
 *
 * 生产部署见 docs/deploy/；本脚本只用于开发。
 */

import http from 'node:http';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createApp } from '../apps/server/src/app.js';
import { createDbAdapter } from '../apps/server/src/core/adapters/db/index.js';
import { createLogger } from '../apps/server/src/core/logger/index.js';
import { toFetchRequest, sendFetchResponse } from './node-http-adapter.mjs';
import { applyMigrations } from './migrate.mjs';
import { seedSettings } from './seed.mjs';
import { createStaticHandler } from './static-server.mjs';
import { loadDotEnv } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

loadDotEnv();

const logger = createLogger({ app: 'server', module: 'dev' });
const env = process.env;
// PORT 必须为正整数（环境里常见的 PORT=0 表示“随机端口”，本地开发不可用，回落默认值）
const parsedPort = Number(env.PORT);
const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 3199;
if (port !== parsedPort) logger.warn('invalid PORT value, falling back to default', { port: env.PORT });

const db = createDbAdapter(env, { logger });
const app = createApp({ db, env, logger });

// 开发环境自动迁移 + 种子（幂等）
await applyMigrations(db, { logger });
await seedSettings({ adapter: db, logger, env });

const serveStatic = createStaticHandler({ root: ROOT });
// 开发服务器：首页即前端应用入口（apps/web/index.html），其余资源按仓库根路径提供
const serveApp = createStaticHandler({ root: path.join(ROOT, 'apps/web') });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/') || url.pathname === '/api/health' || url.pathname === '/health') {
      const clientIp = req.socket?.remoteAddress ?? undefined;
      const response = await app.fetch(toFetchRequest(req), { ...env, __platform: 'node', __clientIp: clientIp });
      await sendFetchResponse(response, res);
      return;
    }
    const response = url.pathname === '/' || url.pathname === '/index.html'
      ? await serveApp(url)
      : await serveStatic(url);
    if (response) {
      await sendFetchResponse(response, res);
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: { code: 'NOT_FOUND', message: 'Not found' } }));
  } catch (err) {
    logger.error('dev server request failed', err, { traceId: req.headers['x-trace-id'] });
    if (!res.headersSent) {
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }));
    } else {
      res.end();
    }
  }
});

server.listen(port, () => {
  logger.info('dev server listening', { port, url: `http://localhost:${port}` });
});
