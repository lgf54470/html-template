import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const errors = [];
const locales = ['zh-CN.json', 'zh-TW.json', 'en.json'];
for (const entry of await readdir('apps/web/src/modules', { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const directory = join('apps/web/src/modules', entry.name, 'locales');
  const bundles = [];
  for (const locale of locales) {
    try { bundles.push({ locale, data: JSON.parse(await readFile(join(directory, locale), 'utf8')) }); }
    catch { errors.push(`${relative('.', directory)}: missing or invalid ${locale}`); }
  }
  if (bundles.length === locales.length) {
    const expected = Object.keys(bundles[0].data).sort().join('\n');
    for (const bundle of bundles.slice(1)) if (Object.keys(bundle.data).sort().join('\n') !== expected) errors.push(`${relative('.', directory)}: key mismatch in ${bundle.locale}`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else process.stdout.write('i18n key checks passed.\n');
