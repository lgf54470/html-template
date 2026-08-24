import { createLogger } from '../logger/logger.js';
import { AppError } from './errors.js';
import { failure } from './response.js';

function traceId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function requestIdMiddleware() {
  return async (c, next) => {
    const incoming = c.req.header('X-Trace-Id');
    const id = incoming && /^[a-zA-Z0-9._-]{8,128}$/.test(incoming) ? incoming : traceId();
    c.set('traceId', id);
    c.header('X-Trace-Id', id);
    await next();
  };
}

export function securityHeadersMiddleware() {
  return async (c, next) => {
    c.header('Content-Security-Policy', "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('Referrer-Policy', 'no-referrer');
    await next();
  };
}

export function accessLogMiddleware() {
  const logger = createLogger({ app: 'server', module: 'http' });
  return async (c, next) => {
    const started = Date.now();
    try {
      await next();
    } finally {
      logger.info('request completed', {
        method: c.req.method,
        path: c.req.path,
        status: c.res.status,
        durationMs: Date.now() - started,
        traceId: c.get('traceId'),
      });
    }
  };
}

export function installErrorHandler(app) {
  app.onError((error, c) => {
    const logger = createLogger({ app: 'server', module: 'http' });
    const appError = error instanceof AppError ? error : new AppError('INTERNAL_ERROR', 'Internal server error', { cause: error });
    logger.error('request failed', error, { code: appError.code, traceId: c.get('traceId') });
    return failure(c, appError, c.get('traceId'), appError.expose ? appError.message : 'Internal server error');
  });
}
