import { Hono } from 'hono';
import { createLogger } from '../../core/logger/logger.js';
import { success } from '../../core/http/response.js';
import { createChatService } from './service.js';

const service = createChatService({ logger: createLogger({ app: 'server', module: 'chat' }) });
const routes = new Hono();
routes.get('/status', (c) => success(c, service.status(c.get('traceId'))));
export default routes;
