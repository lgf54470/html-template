import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist/web', { recursive: true, force: true });
await mkdir('dist/web', { recursive: true });
await cp('apps/web', 'dist/web', { recursive: true });
await cp('packages', 'dist/web/packages', { recursive: true });
process.stdout.write('Built dist/web from native ESM sources.\n');
