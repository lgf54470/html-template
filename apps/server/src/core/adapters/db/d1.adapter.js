/**
 * core/adapters/db/d1.adapter.js —— Cloudflare D1（原生 binding，ARCHITECTURE.md § 6.3）。
 *
 * 环境注入：env.DB（通过 envProvider 延迟读取，兼容 Workers 每请求 env）。
 *
 * 事务说明：D1 的事务是“单批原子”，跨语句的交互式事务需要实验性 Session API，
 * 模板采用保守策略——transaction(fn) 内只允许写（run），全部语句经 env.DB.batch 一次提交，
 * 保持原子性；事务内读会抛出 NOT_IMPLEMENTED。SQLite 适配器（本地/测试）支持完整事务。
 */

export class D1Adapter {
  /**
   * @param {() => { DB: import('@cloudflare/workers-types').D1Database }} envProvider
   */
  constructor(envProvider) {
    this.envProvider = envProvider;
  }

  get db() {
    const env = this.envProvider();
    if (!env?.DB) throw new Error('D1 binding DB is not available');
    return env.DB;
  }

  async query(sql, params = []) {
    const res = await this.db.prepare(sql).bind(...params).all();
    return res.results;
  }

  async run(sql, params = []) {
    const res = await this.db.prepare(sql).bind(...params).run();
    const meta = res.meta ?? {};
    return {
      changes: Number(meta.changes ?? 0),
      lastInsertId: meta.last_row_id !== undefined ? Number(meta.last_row_id) : undefined,
    };
  }

  /** 批量原子提交（仅写；事务内读不支持，见类注释）。 */
  async transaction(fn) {
    const queue = [];
    const tx = {
      query: () => {
        throw new Error('NOT_IMPLEMENTED: reads inside D1 transaction are not supported');
      },
      run: (sql, params = []) => {
        queue.push(this.db.prepare(sql).bind(...params));
        return Promise.resolve({ changes: 0 });
      },
      transaction: () => {
        throw new Error('NOT_IMPLEMENTED: nested transactions are not supported');
      },
    };
    await fn(tx);
    if (queue.length === 0) return undefined;
    const results = await this.db.batch(queue);
    const last = results[results.length - 1];
    const meta = last?.meta ?? {};
    return { changes: Number(meta.changes ?? 0), lastInsertId: meta.last_row_id };
  }

  async exec(sql) {
    await this.db.exec(sql);
  }

  close() {}
}
