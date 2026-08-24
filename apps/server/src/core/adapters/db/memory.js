export class MemoryAdapter {
  constructor() {
    this.tables = new Map();
    this.ids = new Map();
  }

  table(name) {
    if (!this.tables.has(name)) this.tables.set(name, []);
    return this.tables.get(name);
  }

  async query(sql, params = []) {
    const table = tableName(sql);
    if (!table) return [];
    const rows = this.table(table).map((row) => ({ ...row }));
    if (/WHERE\s+key\s*=\s*\?/i.test(sql)) return rows.filter((row) => row.key === params[0]);
    if (/WHERE\s+id\s*=\s*\?/i.test(sql)) return rows.filter((row) => row.id === Number(params[0]));
    if (/ORDER BY/i.test(sql)) return rows.sort((a, b) => Number(b.created_at ?? 0) - Number(a.created_at ?? 0)).slice(0, Number(params.at(-1)) || rows.length);
    return rows;
  }

  async run(sql, params = []) {
    const table = tableName(sql);
    if (!table) return { changes: 0 };
    const rows = this.table(table);
    if (/INSERT\s+INTO/i.test(sql)) {
      const row = insertRow(sql, params, this.ids, table);
      rows.push(row);
      return { changes: 1, lastInsertId: row.id };
    }
    if (/UPDATE/i.test(sql)) {
      const id = params.at(-1);
      const row = rows.find((item) => item.id === Number(id) || item.key === id);
      if (!row) return { changes: 0 };
      Object.assign(row, params.slice(0, -1));
      return { changes: 1 };
    }
    if (/DELETE/i.test(sql)) {
      const id = params[0];
      const before = rows.length;
      this.tables.set(table, rows.filter((row) => row.id !== Number(id) && row.key !== id));
      return { changes: before - this.table(table).length };
    }
    return { changes: 0 };
  }

  async transaction(fn) {
    return fn(this);
  }
}

function tableName(sql) {
  return sql.match(/(?:FROM|INTO|UPDATE|TABLE)\s+([a-zA-Z_][\w]*)/i)?.[1];
}

function insertRow(sql, params, ids, table) {
  const columns = sql.match(/INSERT\s+INTO\s+\w+\s*\(([^)]+)\)/i)?.[1]
    ?.split(',').map((column) => column.trim()) ?? [];
  const row = Object.fromEntries(columns.map((column, index) => [column, params[index]]));
  if (!('id' in row)) {
    const id = (ids.get(table) ?? 0) + 1;
    ids.set(table, id);
    row.id = id;
  }
  return row;
}
