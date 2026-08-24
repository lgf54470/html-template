import { D1Adapter } from './d1.js';
import { MemoryAdapter } from './memory.js';
import { TursoAdapter } from './turso.js';

const adapterCache = new WeakMap();
let nodeAdapterPromise;

export async function createDbAdapter(env = {}) {
  if (env && typeof env === 'object' && adapterCache.has(env)) return adapterCache.get(env);
  const adapter = await createAdapter(env);
  if (env && typeof env === 'object') adapterCache.set(env, adapter);
  return adapter;
}

async function createAdapter(env) {
  const driver = env.DATABASE_DRIVER ?? globalThis.process?.env?.DATABASE_DRIVER ?? 'auto';
  if (driver === 'memory') return new MemoryAdapter();
  if (driver === 'd1' || (driver === 'auto' && env.DB)) return new D1Adapter(env.DB);
  const url = env.TURSO_DATABASE_URL ?? globalThis.process?.env?.TURSO_DATABASE_URL;
  const token = env.TURSO_AUTH_TOKEN ?? globalThis.process?.env?.TURSO_AUTH_TOKEN;
  if (driver === 'turso' || (driver === 'auto' && url && token)) return new TursoAdapter({ url, authToken: token });
  nodeAdapterPromise ??= Promise.all([import('node:sqlite'), import('./sqlite.js')]);
  const [{ DatabaseSync }, { SqliteAdapter }] = await nodeAdapterPromise;
  return new SqliteAdapter(env.SQLITE_PATH ?? globalThis.process?.env?.SQLITE_PATH ?? './.data/app.db', DatabaseSync);
}

export { D1Adapter, MemoryAdapter, TursoAdapter };
