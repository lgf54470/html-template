import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { Readable } from 'node:stream';

const root = new URL('../apps/web/', import.meta.url);
const packagesRoot = new URL('../packages/', import.meta.url);
const port = Number(process.env.DEV_WEB_PORT ?? 5174);
const apiOrigin = process.env.API_ORIGIN ?? 'http://127.0.0.1:3199';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

const server = http.createServer(async (request, response) => {
  try {
    if (request.url?.startsWith('/api/')) return proxy(request, response);
    return serve(request, response);
  } catch {
    response.statusCode = 500;
    response.end('Internal server error');
  }
});
server.listen(port, () => process.stdout.write(`Web server listening on http://127.0.0.1:${port}\n`));

async function proxy(request, response) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) if (value) headers.set(name, Array.isArray(value) ? value.join(',') : value);
  const body = ['GET', 'HEAD'].includes(request.method) ? undefined : Readable.toWeb(request);
  const result = await fetch(`${apiOrigin}${request.url}`, { method: request.method, headers, body, duplex: 'half' });
  response.statusCode = result.status;
  result.headers.forEach((value, name) => response.setHeader(name, value));
  if (result.body) for await (const chunk of Readable.fromWeb(result.body)) response.write(chunk);
  response.end();
}

async function serve(request, response) {
  const requestPath = decodeURIComponent((request.url ?? '/').split('?')[0]);
  const isPackage = requestPath.startsWith('/packages/');
  const base = isPackage ? packagesRoot.pathname : root.pathname;
  const relativePath = isPackage ? requestPath.slice('/packages/'.length) : requestPath === '/' ? 'index.html' : requestPath.slice(1);
  const candidate = normalize(join(base, relativePath));
  if (!candidate.startsWith(base)) { response.statusCode = 403; return response.end('Forbidden'); }
  let file = candidate;
  try { if (!(await stat(file)).isFile()) throw new Error('not a file'); }
  catch { file = join(root.pathname, 'index.html'); }
  response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
  createReadStream(file).pipe(response);
}
