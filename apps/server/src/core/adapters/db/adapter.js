/**
 * @typedef {object} DbAdapter
 * @property {(sql: string, params: unknown[]) => Promise<object[]>} query
 * @property {(sql: string, params: unknown[]) => Promise<{changes: number, lastInsertId?: number}>} run
 * @property {<T>(fn: (tx: DbAdapter) => Promise<T>) => Promise<T>} transaction
 */

export {};
