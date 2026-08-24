import { readdir, readFile } from 'node:fs/promises';
import { createDbAdapter } from '../apps/server/src/core/adapters/db/index.js';
import { loadEnv } from './load-env.mjs';

await loadEnv();
const db = await createDbAdapter(process.env);
await runStatements(db, `CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL);`);
const applied = new Set((await db.query('SELECT name FROM schema_migrations ORDER BY name', [])).map((row) => row.name));
const files = (await readdir('db/migrations')).filter((file) => /^\d{4}_.+\.sql$/.test(file)).sort();
for (const file of files) {
  if (applied.has(file)) continue;
  const source = await readFile(`db/migrations/${file}`, 'utf8');
  await db.transaction(async (tx) => {
    await runStatements(tx, source);
    await tx.run('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)', [file, Date.now()]);
  });
  process.stdout.write(`Applied ${file}\n`);
}

async function runStatements(adapter, source) {
  for (const statement of source.split(';').map((item) => item.trim()).filter(Boolean)) await adapter.run(statement, []);
}
