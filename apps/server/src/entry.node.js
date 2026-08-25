/**
 * entry.node.js —— Node 平台薄适配层（ADR-0002，自研 Node⇄Fetch 桥接，不依赖 @hono/node-server）。
 *
 * 职责仅限：把 Node IncomingMessage/ServerResponse 转成标准 Request/Response，
 * 并把平台环境变量/来源 IP 注入上下文。不写业务逻辑。
 */

import http from 'node:http';
import { createApp } from './app.js';
import { createDbAdapter } from './core/adapters/db/index.js';
import { createLogger } from './core/logger/index.js';
import { toFetchRequest, sendFetchResponse } from '../../../scripts/node-http-adapter.mjs';

const env = process.env;
const logger = createLogger({ app: 'server', module: 'entry' });

let db;
try {
  db = createDbAdapter(env, { logger });
} catch (err) {
  logger.fatal('failed to init db adapter', err);
  throw err;
}

const app = createApp({ db, env, logger });
// PORT 必须为正整数（PORT=0 表示随机端口，生产容器不可用，回落默认值）
const parsedPort = Number(env.PORT);
const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 3000;

const server = http.createServer(async (req, res) => {
  try {
    const clientIp = req.socket?.remoteAddress ?? undefined;
    const response = await app.fetch(toFetchRequest(req), { ...env, __platform: 'node', __clientIp: clientIp });
    await sendFetchResponse(response, res);
  } catch (err) {
    logger.error('request handling failed', err, { traceId: req.headers['x-trace-id'] });
    if (!res.headersSent) {
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }));
    } else {
      res.end();
    }
  }
});

server.listen(port, () => {
  logger.info('node server listening', { port });
});

export { app, server };
