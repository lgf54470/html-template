import { readdir, writeFile } from 'node:fs/promises';

const name = process.argv[2];
if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
  console.error('Usage: node scripts/generate-migration.mjs <kebab-case-name>');
  process.exit(1);
}
const files = await readdir('db/migrations').catch(() => []);
const numbers = files.map((file) => Number(file.slice(0, 4))).filter(Number.isFinite);
const next = String(Math.max(0, ...numbers) + 1).padStart(4, '0');
const path = `db/migrations/${next}_${name}.sql`;
await writeFile(path, `-- Describe the query/index scenario for this migration.\n-- Add only parameterized application queries in repository code.\n\n`);
process.stdout.write(`${path}\n`);
