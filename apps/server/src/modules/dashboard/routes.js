/**
 * dashboard 模块 routes —— 仅参数校验 + 调用 service。
 */

import { Hono } from 'hono';
import { ok } from '../../core/http/response.js';

export function createDashboardRoutes({ service }) {
  const app = new Hono();

  app.get('/overview', async (c) => {
    const traceId = c.get('traceId');
    return ok(c, await service.getOverview({ traceId }));
  });

  return app;
}
