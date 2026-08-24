/**
 * Unified HTTP response helpers and error handling.
 */

import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';

/**
 * Send a successful JSON response.
 * @param {import('hono').Context} c
 * @param {*} data
 * @param {number} [status=200]
 */
export function ok(c, data, status = 200) {
  const body = { ok: true, data };
  if (c.get('traceId')) body.traceId = c.get('traceId');
  return c.json(body, status);
}

/**
 * Send an error JSON response.
 * @param {import('hono').Context} c
 * @param {string} code Error code from ERROR_CODES
 * @param {string} message Human-readable message
 * @param {number} [status=400]
 */
export function fail(c, code, message, status = 400) {
  const body = { ok: false, error: { code, message } };
  if (c.get('traceId')) body.error.traceId = c.get('traceId');
  return c.json(body, status);
}

/**
 * Global error handler middleware for Hono.
 */
export function errorHandler(err, c) {
  const log = c.get?.('logger');
  const traceId = c.get?.('traceId') || 'unknown';
  if (log) {
    log.error('unhandled error', err, { traceId });
  } else {
    console.error(`[ERROR] Unhandled error traceId=${traceId}`, err);
  }
  return c.json({
    ok: false,
    error: { code: ERROR_CODES.INTERNAL_ERROR, message: 'Internal server error', traceId },
  }, 500);
}

/**
 * Request ID middleware — generates or forwards X-Trace-Id.
 */
export function requestIdMiddleware() {
  return async (c, next) => {
    const traceId = c.req.header('X-Trace-Id') || crypto.randomUUID();
    c.set('traceId', traceId);
    c.res.headers.set('X-Trace-Id', traceId);
    await next();
  };
}