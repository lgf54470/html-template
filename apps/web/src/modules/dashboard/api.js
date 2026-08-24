/**
 * Dashboard API — fetch aggregated stats.
 */

import { apiRequest } from '../../core/api-client/index.js';

export async function fetchDashboard() {
  return apiRequest('/dashboard');
}