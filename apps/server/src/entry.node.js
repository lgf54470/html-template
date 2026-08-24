import http from 'node:http';
import { loadEnv } from '../../../scripts/load-env.mjs';
import { app, serverLogger } from './app.js';
import { sendFetchResponse, toFetchRequest } from '../../../scripts/node-http-adapter.mjs';

await loadEnv();
const port = Number(process.env.PORT ?? 3199);
const server = http.createServer(async (request, response) => {
  try {
    const result = await app.fetch(toFetchRequest(request), { ...process.env, __platform: 'node' });
    await sendFetchResponse(result, response);
  } catch (error) {
    serverLogger.fatal('unhandled node request failure', error);
    response.statusCode = 500;
    response.end('Internal server error');
  }
});

server.listen(port, () => serverLogger.info('node server listening', { port }));
