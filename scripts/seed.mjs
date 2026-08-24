import { readdir, readFile } from 'node:fs/promises';
import { createDbAdapter } from '../apps/server/src/core/adapters/db/index.js';
import { loadEnv } from './load-env.mjs';

await loadEnv();
const db = await createDbAdapter(process.env);
const files = (await readdir('db/seeds')).filter((file) => file.endsWith('.sql')).sort();
for (const file of files) {
  const source = await readFile(`db/seeds/${file}`, 'utf8');
  for (const statement of source.split(';').map((item) => item.trim()).filter(Boolean)) await db.run(statement, []);
  process.stdout.write(`Applied seed ${file}\n`);
}
