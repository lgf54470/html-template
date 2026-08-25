/**
 * scripts/node-http-adapter.mjs —— Node ⇄ Fetch 桥接（ADR-0002）。
 *
 * 把 Node 的 IncomingMessage/ServerResponse 转换为标准 Request/Response，
 * 让 Hono 的 app.fetch 可以在纯 Node http 上运行，从而不引入 @hono/node-server。
 */

import { Readable } from 'node:stream';

/**
 * Node IncomingMessage → 标准 Request。
 * @param {import('node:http').IncomingMessage} req
 * @returns {Request}
 */
export function toFetchRequest(req) {
  const host = req.headers.host ?? 'localhost';
  const url = new URL(req.url ?? '/', `http://${host}`);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) headers.append(key, v);
    } else {
      headers.set(key, value);
    }
  }
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const body = hasBody ? Readable.toWeb(req) : undefined;
  return new Request(url, {
    method: req.method,
    headers,
    body,
    duplex: 'half',
  });
}

/**
 * 标准 Response → Node ServerResponse。
 * @param {Response} response
 * @param {import('node:http').ServerResponse} res
 */
export async function sendFetchResponse(response, res) {
  const headers = {};
  for (const [key, value] of response.headers.entries()) {
    headers[key] = value;
  }
  res.writeHead(response.status, headers);
  if (response.body) {
    for await (const chunk of response.body) {
      res.write(chunk);
    }
  }
  res.end();
}
