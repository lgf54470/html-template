/**
 * Dev Web Server — static file server for local frontend development.
 * Serves ES modules with correct MIME types + SPA fallback.
 *
 * Usage: node scripts/dev-web.mjs
 */

import http from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const STATIC_ROOT = resolve(ROOT, 'apps/web');

const PORT = parseInt(process.env.DEV_WEB_PORT || '5174', 10);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
};

function tryServe(resolvedPath) {
  try {
    const stat = statSync(resolvedPath);
    const finalPath = stat.isDirectory() ? resolve(resolvedPath, 'index.html') : resolvedPath;
    const ext = extname(finalPath);
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
    const content = readFileSync(finalPath);
    return { content, mimeType };
  } catch {
    return null;
  }
}

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;

  // 1. Try apps/web directory
  let filePath = resolve(STATIC_ROOT, '.' + pathname);
  let result = tryServe(filePath);

  // 1b. Try with .js extension
  if (!result && !extname(filePath)) {
    result = tryServe(filePath + '.js');
  }

  // 2. Try project root for packages/ only (prevent path traversal to .env etc.)
  if (!result && pathname.startsWith('/packages/')) {
    const safe = pathname.replace(/\.\.(\/|$)/g, '');
    result = tryServe(resolve(ROOT, '.' + safe));
  }

  // 3. SPA fallback: serve apps/web/index.html for client-side routing
  if (!result) {
    result = tryServe(resolve(STATIC_ROOT, 'index.html'));
  }

  if (result) {
    res.writeHead(200, {
      'Content-Type': result.mimeType,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-cache',
    });
    res.end(result.content);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`✅ Dev web server running at http://localhost:${PORT}`);
});