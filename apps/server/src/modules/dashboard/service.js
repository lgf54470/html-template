/**
 * Dashboard service — aggregated statistics from other modules.
 */

import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'dashboard' });

/**
 * Get dashboard summary statistics.
 * SEC-008: No longer leaks process.uptime() or platform info to clients.
 */
export async function getDashboardSummary() {
  return {
    notes: { total: 0, tags: 0 },
    chat: { conversations: 0 },
  };
}