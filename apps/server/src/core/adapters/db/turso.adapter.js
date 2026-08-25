/**
 * core/adapters/db/turso.adapter.js —— Turso 走 Hrana-over-HTTP（ADR-0003，零 SDK）。
 *
 * 用原生 fetch 直连 libsql HTTP 端点（/v2/pipeline），
 * 参数类型化、结果列名映射、批事务原子提交均在此实现。
 */

/** JS 值 → Hrana 类型化参数。 */
export function toHranaParam(value) {
  if (value === null || value === undefined) return { type: 'null' };
  if (typeof value === 'bigint') return { type: 'integer', value: value.toString() };
  if (typeof value === 'number') {
    return Number.isInteger(value)
      ? { type: 'integer', value: value.toString() }
      : { type: 'float', value: value.toString() };
  }
  if (typeof value === 'boolean') return { type: 'integer', value: value ? '1' : '0' };
  if (typeof value === 'string') return { type: 'text', value };
  if (value instanceof Uint8Array) return { type: 'blob', base64: bytesToBase64Local(value) };
  // 兜底：对象转 JSON 字符串
  return { type: 'text', value: JSON.stringify(value) };
}

function bytesToBase64Local(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

/** Hrana 结果值 → JS 值。 */
export function fromHranaValue(value) {
  if (!value || typeof value !== 'object') return value;
  switch (value.type) {
    case 'null':
      return null;
    case 'integer':
    case 'float':
      return Number(value.value);
    case 'text':
      return value.value;
    case 'blob':
      return value.base64 ?? '';
    default:
      return value.value ?? null;
  }
}

/** 校验 Hrana 响应，抛错携带可读信息。 */
function throwIfError(response, sql) {
  if (response.type === 'error') {
    const err = new Error(`turso query failed: ${response.error?.message ?? 'unknown'} (sql: ${sql})`);
    err.code = 'TURSO_ERROR';
    throw err;
  }
}

export class TursoAdapter {
  /**
   * @param {() => { TURSO_DATABASE_URL?: string; TURSO_AUTH_TOKEN?: string }} envProvider
   * @param {typeof fetch} [fetchImpl] 便于测试注入
   */
  constructor(envProvider, fetchImpl = fetch) {
    this.envProvider = envProvider;
    this.fetchImpl = fetchImpl;
  }

  get config() {
    const env = this.envProvider();
    if (!env.TURSO_DATABASE_URL || !env.TURSO_AUTH_TOKEN) {
      throw new Error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are required for TursoAdapter');
    }
    return { url: env.TURSO_DATABASE_URL.replace(/\/$/, ''), token: env.TURSO_AUTH_TOKEN };
  }

  /**
   * 发送一条 pipeline 请求。
   * @param {object[]} requests
   */
  async pipeline(requests) {
    const { url, token } = this.config;
    const res = await this.fetchImpl(`${url}/v2/pipeline`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ requests, baton: null }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`turso http ${res.status}: ${text.slice(0, 200)}`);
    }
    const json = await res.json();
    return json.results ?? [];
  }

  /** 单条 execute 请求。 */
  executeRequest(sql, params) {
    return {
      type: 'execute',
      stmt: { sql, args: params.map(toHranaParam) },
      want_rows: true,
    };
  }

  async query(sql, params = []) {
    const results = await this.pipeline([this.executeRequest(sql, params)]);
    const response = results[0]?.response ?? {};
    throwIfError(response, sql);
    const result = response.result ?? {};
    const cols = (result.cols ?? []).map((c) => c.name);
    return (result.rows ?? []).map((row) => {
      const obj = {};
      row.forEach((cell, i) => {
        obj[cols[i] ?? String(i)] = fromHranaValue(cell);
      });
      return obj;
    });
  }

  async run(sql, params = []) {
    const results = await this.pipeline([this.executeRequest(sql, params)]);
    const response = results[0]?.response ?? {};
    throwIfError(response, sql);
    const result = response.result ?? {};
    return {
      changes: Number(result.affected_row_count ?? 0),
      lastInsertId: result.last_insert_rowid !== undefined ? Number(result.last_insert_rowid) : undefined,
    };
  }

  /** 单 pipeline 原子提交（仅写；事务内读不支持，见 d1.adapter.js 类注释的同一策略）。 */
  async transaction(fn) {
    const queue = [];
    const tx = {
      query: () => {
        throw new Error('NOT_IMPLEMENTED: reads inside Turso transaction are not supported');
      },
      run: (sql, params = []) => {
        queue.push([sql, params]);
        return Promise.resolve({ changes: 0 });
      },
      transaction: () => {
        throw new Error('NOT_IMPLEMENTED: nested transactions are not supported');
      },
    };
    await fn(tx);
    if (queue.length === 0) return undefined;
    const results = await this.pipeline(queue.map(([sql, params]) => this.executeRequest(sql, params)));
    const last = results[results.length - 1]?.response ?? {};
    throwIfError(last, 'transaction');
    const result = last.result ?? {};
    return { changes: Number(result.affected_row_count ?? 0), lastInsertId: result.last_insert_rowid };
  }

  async exec(sql) {
    // 迁移只跑在本地 SQLite；远程库用 turso CLI 建表。此处给出明确错误。
    throw new Error('NOT_IMPLEMENTED: run migrations locally with SQLite and apply schema to Turso via turso CLI');
  }

  close() {}
}
