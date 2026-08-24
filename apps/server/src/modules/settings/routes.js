import { Hono } from 'hono';
import { createLogger } from '../../core/logger/logger.js';
import { success } from '../../core/http/response.js';
import { badRequest } from '../../core/http/errors.js';
import { createDbAdapter } from '../../core/adapters/db/index.js';
import { createSettingsRepository } from './repository.js';
import { createSettingsService } from './service.js';

const repository = createSettingsRepository();
const service = createSettingsService({
  repository,
  getDb: (env) => createDbAdapter(env),
  logger: createLogger({ app: 'server', module: 'settings' }),
});
const routes = new Hono();

routes.get('/display', async (c) => success(c, await service.getDisplay(c.env ?? {}, c.get('traceId'))));
routes.put('/display', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw badRequest('Request body must be an object');
  return success(c, await service.updateDisplay(c.env ?? {}, body, c.get('traceId')));
});

export default routes;
