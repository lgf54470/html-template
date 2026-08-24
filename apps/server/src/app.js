/**
 * Hono application assembly — middleware chain and module route registration.
 *
 * Middleware order:
 *   1. requestId (X-Trace-Id)
 *   2. logger
 *   3. errorHandler
 *   4. auth (except /api/auth/login, /api/health)
 *   5. Module routes
 */

import { Hono } from 'hono';
import { requestIdMiddleware, errorHandler } from './core/http/index.js';
import { authMiddleware, importHmacKey } from './core/auth/index.js';
import { createLogger } from './core/logger/index.js';

const log = createLogger({ app: 'server', module: 'app' });

/** @type {Map<string, CryptoKey>} */
let _hmacKey = null;

async function getHmacKey() {
  if (_hmacKey) return _hmacKey;
  const secret = process.env.AUTH_TOKEN_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      log.fatal('AUTH_TOKEN_SECRET not set in production — refusing to start');
      process.exit(1);
    }
    const msg = 'AUTH_TOKEN_SECRET not set — using ephemeral key (sessions will not survive restarts)';
    log.warn(msg);
    console.warn(`\x1b[33m[WARN] ${msg}\x1b[0m`);
    const raw = crypto.getRandomValues(new Uint8Array(32));
    _hmacKey = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
    return _hmacKey;
  }
  _hmacKey = await importHmacKey(secret);
  return _hmacKey;
}

/**
 * Create and configure the Hono application.
 * @param {object} [env] Platform environment override
 * @returns {Promise<Hono>}
 */
export async function createApp(env = {}) {
  const app = new Hono();

  // Merge env into process.env for convenience
  if (env) {
    for (const [k, v] of Object.entries(env)) {
      if (typeof v === 'string') process.env[k] = v;
    }
  }

  const hmacKey = await getHmacKey();
  const authMw = authMiddleware(hmacKey);

  // 1. Request ID
  app.use('*', requestIdMiddleware());

  // 2. Logger middleware
  app.use('*', async (c, next) => {
    const start = Date.now();
    await next();
    const ms = Date.now() - start;
    log.info(`${c.req.method} ${c.req.path}`, { status: c.res.status, ms, traceId: c.get('traceId') });
  });

  // 3. Error handler
  app.onError(errorHandler);

  // 4. Auth (skips login and health internally)
  const PUBLIC_PATHS = ['/api/auth/login', '/api/health'];
  app.use('/api/*', async (c, next) => {
    if (PUBLIC_PATHS.includes(c.req.path)) return next();
    return authMw(c, next);
  });

  // 5. CORS helper — dev mode: allow all; production: restrict to configured origin
  app.use('/api/*', async (c, next) => {
    const origin = c.req.header('Origin') || '';
    const allowedOrigin = process.env.NODE_ENV === 'production'
      ? (process.env.CORS_ORIGIN || origin)
      : '*';
    c.res.headers.set('Access-Control-Allow-Origin', allowedOrigin);
    c.res.headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Auth-Password, X-Trace-Id, X-Locale');
    c.res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    c.res.headers.set('Vary', 'Origin');
    if (c.req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c.res.headers });
    await next();
  });

  // 5c. Request body size limit — prevent DoS via large payloads (SEC-005)
  const MAX_BODY_SIZE = parseInt(process.env.MAX_BODY_SIZE || '1048576', 10); // default 1MB
  app.use('/api/*', async (c, next) => {
    const contentLength = parseInt(c.req.header('Content-Length') || '0', 10);
    if (contentLength > MAX_BODY_SIZE) {
      return c.json({
        ok: false,
        error: { code: 'PAYLOAD_TOO_LARGE', message: `Request body exceeds ${MAX_BODY_SIZE} bytes` },
      }, 413);
    }
    await next();
  });

  // 5b. CSP — per ARCHITECTURE.md ￯ﾂﾺ 10 å®￯ﾅﾸﾅﾺﾇ
  app.use('/api/*', async (c, next) => {
    await next();
    const ct = c.res.headers.get('Content-Type') || '';
    if (ct.includes('text/html') || ct.includes('application/json')) {
      c.res.headers.set(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
        "img-src 'self' data:; connect-src 'self'; font-src 'self'; " +
        "form-action 'self'; base-uri 'self'; object-src 'none'"
      );
      c.res.headers.set('X-Content-Type-Options', 'nosniff');
      c.res.headers.set('X-Frame-Options', 'DENY');
      c.res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    }
  });

  // 6. Health check
  app.get('/api/health', (c) => c.json({ ok: true, data: { status: 'healthy' } }));

  // 7. Register auth routes
  const { registerAuthRoutes } = await import('./modules/auth/routes.js');
  registerAuthRoutes(app, hmacKey);

  // 8. Register settings routes
  const { registerSettingsRoutes } = await import('./modules/settings/routes.js');
  registerSettingsRoutes(app);

  // 9. Register dashboard routes
  const { registerDashboardRoutes } = await import('./modules/dashboard/routes.js');
  registerDashboardRoutes(app);

  // 10. Register notes routes
  const { registerNotesRoutes } = await import('./modules/notes/routes.js');
  registerNotesRoutes(app);

  return app;
}