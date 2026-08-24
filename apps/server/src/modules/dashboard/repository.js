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

  const notesResult = await db.query(
    'SELECT COUNT(*) as count FROM notes_data'
  );
  const conversationsResult = await db.query(
    'SELECT COUNT(*) as count FROM chat_conversations'
  );

  return {
    notes: notesResult[0]?.count ?? 0,
    conversations: conversationsResult[0]?.count ?? 0,
  };
}