import { readFile } from 'node:fs/promises';

export async function loadEnv(path = '.env') {
  let source;
  try { source = await readFile(path, 'utf8'); } catch { return; }
  for (const line of source.split('\n')) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || match[1] in process.env) continue;
    const value = match[2].replace(/^['"]|['"]$/g, '');
    if (!value.startsWith('#')) process.env[match[1]] = value;
  }
}
