import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const errors = [];
const propertyPattern = /(^|[;{])\s*(border-radius|padding(?:-[a-z-]+)?|margin(?:-[a-z-]+)?|gap|font-size)\s*:\s*([^;}]*)/g;
async function visit(directory) {
  let entries;
  try { entries = await readdir(directory, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await visit(path);
    else if (entry.name.endsWith('.css') && !['tokens.css', 'utilities.css'].includes(entry.name)) {
      const source = await readFile(path, 'utf8');
      if (/#(?:[0-9a-f]{3,8})\b/i.test(source)) errors.push(`${relative('.', path)}: hard-coded color`);
      for (const match of source.matchAll(propertyPattern)) {
        const value = match[3].trim();
        if (/\d/.test(value) && !value.includes('var(--') && value !== '0') errors.push(`${relative('.', path)}: ${match[2]} must use a design token`);
      }
    }
  }
}
await visit('apps/web');
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else process.stdout.write('Style literal checks passed.\n');
