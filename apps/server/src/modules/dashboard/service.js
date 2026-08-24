/**
 * Dashboard service — aggregated statistics from other modules.
 */

import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'dashboard' });

/**
 * Get dashboard summary statistics.
 */
export async function getDashboardSummary() {
  // In a real app, this would aggregate across module repositories.
  // For now, return placeholder data.
  return {
    notes: { total: 0, tags: 0 },
    chat: { conversations: 0 },
    uptime: process.uptime(),
    platform: process.env.__platform || 'node',
  };
}