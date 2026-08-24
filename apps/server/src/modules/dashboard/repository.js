/**
 * Dashboard repository — cross-module aggregation queries.
 *
 * Dashboard aggregates data from multiple modules (notes, chat).
 * Per AGENTS.md §5.2, cross-module data access goes through
 * backend aggregation, not frontend cross-module imports.
 */

import { getDb } from '../../core/adapters/db/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'dashboard' });

/**
 * Get aggregate statistics for the dashboard.
 * @returns {Promise<{ notes: number, conversations: number }>}
 */
export async function getStats() {
  const db = await getDb();

  // PERF-005: Single combined query instead of two sequential round-trips.
  // On Turso this saves one HTTP call (~5-30ms); on SQLite still O(1+1).
  const rows = await db.query(
    `SELECT
      (SELECT COUNT(*) FROM notes_data) as notes,
      (SELECT COUNT(*) FROM chat_conversations) as conversations`
  );

  return {
    notes: rows[0]?.notes ?? 0,
    conversations: rows[0]?.conversations ?? 0,
  };
}