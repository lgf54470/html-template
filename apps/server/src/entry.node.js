/**
 * Node.js entry point.
 *
 * Uses the self-built Node HTTP adapter (see ADR-0002) to bridge
 * Node's IncomingMessage/ServerResponse ↔ Fetch Request/Response.
 */

import http from 'node:http';
import { toFetchRequest, sendFetchResponse } from '../../../scripts/node-http-adapter.mjs';
import { createApp } from './app.js';
import { createLogger } from './core/logger/index.js';

const log = createLogger({ app: 'server', module: 'entry' });

const port = parseInt(process.env.PORT || '3199', 10);

async function main() {
  const app = await createApp();

  const server = http.createServer(async (req, res) => {
    try {
      const request = toFetchRequest(req);
      const response = await app.fetch(request, { __platform: 'node' });
      await sendFetchResponse(response, res);
    } catch (err) {
      log.error('request handling failed', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } }));
      }
    }
  });

  server.listen(port, () => {
    log.info(`Server listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  log.fatal('Failed to start server', err);
  process.exit(1);
});