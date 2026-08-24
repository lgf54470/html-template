import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const errors = [];
async function visit(directory) {
  let entries;
  try { entries = await readdir(directory, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await visit(path);
    else if (/\.(?:js|mjs|css)$/.test(entry.name)) {
      const lines = (await readFile(path, 'utf8')).split('\n').length;
      if (lines > 500) errors.push(`${relative('.', path)}: ${lines} lines`);
    }
  }
}
await visit('apps');
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else process.stdout.write('File line limits passed.\n');
