import { Hono } from 'hono';
import { createLogger } from '../../core/logger/logger.js';
import { badRequest } from '../../core/http/errors.js';
import { success } from '../../core/http/response.js';
import { LoginRateLimiter } from '../../core/auth/rate-limiter.js';
import { createAuthService, ALLOWED_DURATIONS } from './service.js';

const limiter = new LoginRateLimiter();
const logger = createLogger({ app: 'server', module: 'auth' });
const service = createAuthService({ limiter, logger });
const routes = new Hono();

routes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw badRequest('Request body must be JSON');
  if (!ALLOWED_DURATIONS.includes(body.duration)) throw badRequest('Invalid session duration');
  const result = await service.login({
    password: body.password,
    duration: body.duration,
    clientKey: clientKey(c),
    env: c.env ?? {},
    traceId: c.get('traceId'),
    locale: c.req.header('X-Locale') ?? c.req.header('Accept-Language')?.split(',')[0] ?? 'zh-CN',
  });
  return success(c, result);
});

routes.get('/session', (c) => success(c, { authenticated: true, session: c.get('session') }));

function clientKey(c) {
  return c.req.header('CF-Connecting-IP') ?? c.req.header('X-Forwarded-For')?.split(',')[0].trim() ?? 'unknown';
}

export default routes;
