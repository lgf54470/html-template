/**
 * Auth routes — POST /api/auth/login.
 */

import { login } from './service.js';
import { ok, fail } from '../../core/http/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'auth' });

/**
 * Register auth routes on the Hono app.
 * @param {import('hono').Hono} app
 * @param {CryptoKey} hmacKey
 */
export function registerAuthRoutes(app, hmacKey) {
  app.post('/api/auth/login', async (c) => {
    try {
      const body = await c.req.json();
      const { password, duration } = body;

      if (!password || !duration) {
        return fail(c, 'VALIDATION_ERROR', 'password and duration are required', 400);
      }

      const validDurations = [
        '4h', '8h', '12h', '24h',
        '7d', '14d', '30d', '90d',
        'until-browser-close',
      ];
      if (!validDurations.includes(duration)) {
        return fail(c, 'VALIDATION_ERROR', `Invalid duration. Must be one of: ${validDurations.join(', ')}`, 400);
      }

      // Only trust platform-injected headers, never client-supplied X-Forwarded-For.
      // Cloudflare injects CF-Connecting-IP; other platforms use the socket address.
      const ip = c.req.header('CF-Connecting-IP') ||
        (c.env?.__platform === 'node' ? c.req.raw?.socket?.remoteAddress : null) ||
        '127.0.0.1';
      const result = await login({ password, duration, ip }, hmacKey);
      return ok(c, result);
    } catch (err) {
      if (err.code && err.status) {
        return fail(c, err.code, err.message, err.status);
      }
      log.error('login failed', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Login failed', 500);
    }
  });

  log.info('auth routes registered');
}