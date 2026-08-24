import { Hono } from 'hono';
import { createLogger } from '../../core/logger/logger.js';
import { success } from '../../core/http/response.js';
import { createDashboardService } from './service.js';

const logger = createLogger({ app: 'server', module: 'dashboard' });
const service = createDashboardService({ logger });
const routes = new Hono();

routes.get('/summary', (c) => success(c, service.summary(c.get('traceId'))));

export default routes;
