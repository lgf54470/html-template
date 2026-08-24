import { Hono } from 'hono';
import { createLogger } from '../../core/logger/logger.js';
import { badRequest } from '../../core/http/errors.js';
import { success } from '../../core/http/response.js';
import { createDbAdapter } from '../../core/adapters/db/index.js';
import { createNotesService } from './service.js';

const service = createNotesService({
  getDb: (env) => createDbAdapter(env),
  logger: createLogger({ app: 'server', module: 'notes' }),
});
const routes = new Hono();

routes.get('/', async (c) => success(c, await service.list(c.env ?? {}, {
  cursor: c.req.query('cursor'),
  limit: c.req.query('limit'),
}, c.get('traceId'))));
routes.get('/:id', async (c) => success(c, await service.get(c.env ?? {}, c.req.param('id'), c.get('traceId'))));
routes.post('/', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) throw badRequest('Request body must be JSON');
  return success(c, await service.create(c.env ?? {}, body, c.get('traceId')), 201);
});
routes.put('/:id', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) throw badRequest('Request body must be JSON');
  return success(c, await service.update(c.env ?? {}, c.req.param('id'), body, c.get('traceId')));
});
routes.delete('/:id', async (c) => success(c, await service.remove(c.env ?? {}, c.req.param('id'), c.get('traceId'))));

export default routes;
