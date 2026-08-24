import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';

const root = resolve('.');
const sourceConsolePattern = /console\.(?:log|debug|info|warn|error|fatal)\s*\(/;
const errors = [];

async function filesUnder(directory) {
  const result = [];
  async function visit(current) {
    let entries;
    try { entries = await readdir(current, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) await visit(path);
      else if (/\.(?:js|mjs|css)$/.test(entry.name)) result.push(path);
    }
  }
  await visit(directory);
  return result;
}

function moduleInfo(path) {
  const match = path.match(/[\\/]apps[\\/]([^\\/]+)[\\/]src[\\/]modules[\\/]([^\\/]+)[\\/]/);
  return match ? { app: match[1], id: match[2] } : null;
}

for (const file of await filesUnder(join(root, 'apps'))) {
  const source = await readFile(file, 'utf8');
  const info = moduleInfo(file);
  if (sourceConsolePattern.test(source) && !file.includes(`${sep}scripts${sep}`)) errors.push(`${relative(root, file)}: use logger instead of console output`);
  if (/\b(?:window\.)?(?:alert|confirm|prompt)\s*\(/.test(source)) errors.push(`${relative(root, file)}: native dialogs are forbidden`);
  if (info && /\bfetch\s*\(/.test(source) && !file.includes(`${sep}core${sep}api-client${sep}`)) errors.push(`${relative(root, file)}: module network calls must use its api.js and core/api-client`);
  if (info?.app === 'server' && file.endsWith(`${sep}service.js`) && /\bdb\.(?:query|run)\s*\(/.test(source)) errors.push(`${relative(root, file)}: services must use repository functions`);

  if (info) {
    const importPattern = /(?:from\s*|import\s*)['"]([^'"]+)['"]/g;
    for (const match of source.matchAll(importPattern)) {
      if (!match[1].startsWith('.')) continue;
      const target = resolve(join(file, '..'), match[1]);
      const targetInfo = moduleInfo(target);
      if (!targetInfo || targetInfo.app !== info.app || targetInfo.id === info.id) continue;
      if (!target.endsWith(`${sep}public-api.js`)) errors.push(`${relative(root, file)}: forbidden import from module ${targetInfo.id}`);
    }
  }
}

for (const file of await filesUnder(join(root, 'apps'))) {
  const lines = (await readFile(file, 'utf8')).split('\n').length;
  if (lines > 500) errors.push(`${relative(root, file)}: ${lines} lines exceeds the 500 line limit`);
}

for (const moduleDirectory of [join(root, 'apps/web/src/modules'), join(root, 'apps/server/src/modules')]) {
  for (const entry of await readdir(moduleDirectory, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isDirectory()) continue;
    const modulePath = join(moduleDirectory, entry.name);
    const required = moduleDirectory.includes(`${sep}web${sep}`)
      ? ['module.config.js', 'index.js', 'api.js']
      : ['routes.js', 'service.js', 'repository.js', 'schema.sql'];
    for (const filename of required) {
      try { await stat(join(modulePath, filename)); }
      catch { errors.push(`${relative(root, modulePath)}: missing required ${filename}`); }
    }
  }
}

if (errors.length) {
  for (const error of errors) process.stderr.write(`${error}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write('Module boundaries and source safety checks passed.\n');
}
