export class D1Adapter {
  constructor(database) {
    if (!database) throw new Error('D1 database binding is required');
    this.database = database;
  }

  async query(sql, params = []) {
    const result = await this.database.prepare(sql).bind(...params).all();
    return result.results ?? [];
  }

  async run(sql, params = []) {
    const result = await this.database.prepare(sql).bind(...params).run();
    return { changes: result.meta?.changes ?? 0, lastInsertId: result.meta?.last_row_id };
  }

  async transaction(fn) {
    return fn(this);
  }
}
