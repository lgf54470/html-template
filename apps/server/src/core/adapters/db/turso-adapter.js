/**
 * Turso Adapter via Hrana-over-HTTP protocol using native fetch.
 * No @libsql/client dependency.
 */

import { createLogger } from '../../logger/index.js';

const log = createLogger({ app: 'server', module: 'db-turso' });

export class TursoAdapter {
  #url;
  #authToken;

  /**
   * @param {string} url e.g. libsql://database-org.turso.io
   * @param {string} authToken
   */
  constructor(url, authToken) {
    this.#url = url;
    this.#authToken = authToken;
  }

  async init() {
    log.info('Turso adapter initialized', { url: this.#url.replace(/\/\/.*@/, '//[REDACTED]@') });
  }

  async #execute(sql, params = []) {
    const pipelineUrl = `${this.#url}/v2/pipeline`;
    const body = JSON.stringify({
      requests: [{ type: 'execute', stmt: { sql, args: params.map(p => this.#toArg(p)) } }],
    });
    const resp = await fetch(pipelineUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.#authToken}`,
      },
      body,
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Turso HTTP error ${resp.status}: ${text}`);
    }
    const json = await resp.json();
    return json.results?.[0] || {};
  }

  #toArg(val) {
    if (val === null || val === undefined) return { type: 'null' };
    if (typeof val === 'number') {
      return Number.isInteger(val) ? { type: 'integer', value: String(val) } : { type: 'float', value: val };
    }
    return { type: 'text', value: String(val) };
  }

  #parseResponse(result) {
    if (result.type === 'error') throw new Error(`Turso error: ${result.error?.message || 'unknown'}`);
    const columns = result.response?.result?.cols?.map(c => c.name) || [];
    const rows = result.response?.result?.rows || [];
    return rows.map(row => {
      const obj = {};
      columns.forEach((col, i) => {
        const rv = row[i];
        obj[col] = rv?.value ?? null;
      });
      return obj;
    });
  }

  async query(sql, params = []) {
    if (!sql.trim()) return [];
    const result = await this.#execute(sql, params);
    return this.#parseResponse(result);
  }

  async run(sql, params = []) {
    const result = await this.#execute(sql, params);
    const rows = this.#parseResponse(result);
    return {
      changes: result.response?.result?.affectedRowCount || 0,
      lastInsertId: rows[0]?.last_insert_rowid ? Number(rows[0].last_insert_rowid) : undefined,
    };
  }

  async transaction(fn) {
    const statements = [];
    const txAdapter = {
      query: async (sql, params = []) => {
        statements.push({ sql, params });
        return [];
      },
      run: async (sql, params = []) => {
        statements.push({ sql, params });
        return { changes: 0 };
      },
      transaction: async () => { throw new Error('Nested transactions not supported in Turso adapter'); },
    };
    const result = await fn(txAdapter);
    if (statements.length > 0) {
      const requests = [{ type: 'begin' }];
      for (const s of statements) {
        requests.push({ type: 'execute', stmt: { sql: s.sql, args: s.params.map(p => this.#toArg(p)) } });
      }
      requests.push({ type: 'commit' });
      const pipelineUrl = `${this.#url}/v2/pipeline`;
      const resp = await fetch(pipelineUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.#authToken}`,
        },
        body: JSON.stringify({ requests }),
      });
      if (!resp.ok) throw new Error(`Turso transaction failed: ${resp.status}`);
    }
    return result;
  }
}