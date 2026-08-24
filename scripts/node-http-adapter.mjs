/**
 * Node HTTP ↔ Fetch Request/Response bridge (ADR-0002).
 *
 * Converts Node's IncomingMessage/ServerResponse to/from the standard
 * Request/Response objects that Hono's app.fetch expects.
 * No @hono/node-server dependency — ~40 lines of self-contained code.
 */

import { Readable } from 'node:stream';

/**
 * Convert a Node IncomingMessage to a standard Request.
 * @param {import('node:http').IncomingMessage} req
 * @returns {Request}
 */
export function toFetchRequest(req) {
  const protocol = req.socket?.encrypted ? 'https' : 'http';
  const host = req.headers.host || 'localhost';
  const url = `${protocol}://${host}${req.url}`;

  // Convert Node headers (which may be arrays) to plain object
  const headers = new Headers();
  for (const [key, val] of Object.entries(req.headers)) {
    if (val === undefined) continue;
    if (Array.isArray(val)) {
      for (const v of val) headers.append(key, v);
    } else {
      headers.set(key, val);
    }
  }

  // Body: read the request body if method has one
  let body = null;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = Readable.toWeb?.(req) || req;
  }

  return new Request(url, {
    method: req.method,
    headers,
    body,
    duplex: 'half',
  });
}

/**
 * Write a Fetch Response to a Node ServerResponse.
 * @param {Response} response
 * @param {import('node:http').ServerResponse} res
 */
export async function sendFetchResponse(response, res) {
  res.statusCode = response.status;

  for (const [key, val] of response.headers) {
    res.setHeader(key, val);
  }

  if (response.body) {
    const reader = response.body.getReader();
    res.writeHead(response.status);
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    } finally {
      reader.releaseLock();
    }
  } else {
    res.writeHead(response.status);
  }
  res.end();
}