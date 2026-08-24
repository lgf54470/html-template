import { Hono } from 'hono';
import { createLogger } from './core/logger/logger.js';
import { authMiddleware } from './core/auth/middleware.js';
import { requestIdMiddleware, securityHeadersMiddleware, accessLogMiddleware, installErrorHandler } from './core/http/middleware.js';
import { success } from './core/http/response.js';
import authRoutes from './modules/auth/routes.js';
import dashboardRoutes from './modules/dashboard/routes.js';
import notesRoutes from './modules/notes/routes.js';
import chatRoutes from './modules/chat/routes.js';
import settingsRoutes from './modules/settings/routes.js';

export function createApp() {
  const app = new Hono();
  app.use('*', requestIdMiddleware());
  app.use('*', securityHeadersMiddleware());
  app.use('*', accessLogMiddleware());
  installErrorHandler(app);

  app.get('/api/health', (c) => success(c, { status: 'ok', service: 'vanilla-js-template' }));
  app.use('/api/*', async (c, next) => {
    if (c.req.path === '/api/auth/login' || c.req.path === '/api/health') return next();
    return authMiddleware({ secret: c.env?.AUTH_TOKEN_SECRET ?? globalThis.process?.env?.AUTH_TOKEN_SECRET })(c, next);
  });
  app.route('/api/auth', authRoutes);
  app.route('/api/dashboard', dashboardRoutes);
  app.route('/api/notes', notesRoutes);
  app.route('/api/chat', chatRoutes);
  app.route('/api/settings', settingsRoutes);

  app.notFound((c) => c.json({ ok: false, error: { code: 'NOT_FOUND', message: 'Not found', traceId: c.get('traceId') } }, 404));
  return app;
}

export const app = createApp();
export const serverLogger = createLogger({ app: 'server', module: 'app' });
