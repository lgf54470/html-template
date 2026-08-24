/**
 * Dashboard routes — GET /api/dashboard.
 */

import { getDashboardSummary } from './service.js';
import { ok, fail } from '../../core/http/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'dashboard' });

export function registerDashboardRoutes(app) {
  app.get('/api/dashboard', async (c) => {
    try {
      const summary = await getDashboardSummary();
      return ok(c, summary);
    } catch (err) {
      log.error('failed to get dashboard summary', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Failed to get dashboard summary', 500);
    }
  });

  log.info('dashboard routes registered');
}