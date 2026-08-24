/**
 * D1 Adapter for Cloudflare Workers (native D1 binding).
 */

import { createLogger } from '../../logger/index.js';

const log = createLogger({ app: 'server', module: 'db-d1' });

export class D1Adapter {
  #binding;

  /**
   * @param {object} binding Cloudflare D1 binding
   */
  constructor(binding) {
    this.#binding = binding;
  }

  async init() {
    log.info('D1 adapter initialized (Cloudflare binding)');
  }

  async query(sql, params = []) {
    const stmt = this.#binding.prepare(sql).bind(...params);
    const result = await stmt.all();
    return result.results || [];
  }

  async run(sql, params = []) {
    const stmt = this.#binding.prepare(sql).bind(...params);
    const result = await stmt.run();
    return { changes: result.changes || 0, lastInsertId: result.lastRowId || undefined };
  }

  async transaction(fn) {
    const batch = [];
    const txAdapter = {
      query: async (sql, params = []) => {
        batch.push({ sql, params });
        return [];
      },
      run: async (sql, params = []) => {
        batch.push({ sql, params });
        return { changes: 0 };
      },
      transaction: async () => { throw new Error('Nested transactions not supported in D1 adapter'); },
    };
    const result = await fn(txAdapter);
    if (batch.length > 0) {
      const stmts = batch.map(b => this.#binding.prepare(b.sql).bind(...b.params));
      await this.#binding.batch(stmts);
    }
    return result;
  }
}