export class TursoAdapter {
  constructor({ url, authToken, fetchImpl = globalThis.fetch }) {
    if (!url || !authToken) throw new Error('Turso URL and auth token are required');
    this.endpoint = `${toHttpUrl(url).replace(/\/$/, '')}/v2/pipeline`;
    this.authToken = authToken;
    this.fetchImpl = fetchImpl;
  }

  async execute(sql, params = []) {
    const response = await this.fetchImpl(this.endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.authToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests: [{ type: 'execute', stmt: { sql, args: params.map(toHranaValue) } }] }),
    });
    if (!response.ok) throw new Error(`Turso request failed: ${response.status}`);
    const payload = await response.json();
    const result = payload.results?.[0];
    if (result?.type === 'error' || result?.response?.type === 'error') throw new Error(result.error?.message ?? result.response.error?.message ?? 'Turso query failed');
    return result?.response?.result ?? result?.result ?? { cols: [], rows: [], affected_row_count: 0 };
  }

  async query(sql, params = []) {
    const result = await this.execute(sql, params);
    const columns = (result.cols ?? []).map((column) => typeof column === 'string' ? column : column.name);
    return (result.rows ?? []).map((row) => Object.fromEntries(row.map((value, index) => [columns[index], fromHranaValue(value)])));
  }

  async run(sql, params = []) {
    const result = await this.execute(sql, params);
    return { changes: result.affected_row_count ?? 0, lastInsertId: result.last_insert_rowid };
  }

  async transaction(fn) { return fn(this); }
}

function toHttpUrl(url) {
  return url.startsWith('libsql://') ? `https://${url.slice('libsql://'.length)}` : url;
}

function toHranaValue(value) {
  if (value === null || value === undefined) return { type: 'null' };
  if (typeof value === 'number' && Number.isInteger(value)) return { type: 'integer', value: String(value) };
  if (typeof value === 'number') return { type: 'float', value };
  if (typeof value === 'boolean') return { type: 'integer', value: value ? '1' : '0' };
  return { type: 'text', value: String(value) };
}

function fromHranaValue(value) {
  if (value === null || value?.type === 'null') return null;
  if (value?.type === 'integer') return Number(value.value);
  return value?.value ?? value;
}
