import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist/server', { recursive: true, force: true });
await mkdir('dist/server', { recursive: true });
await cp('apps/server/src', 'dist/server/src', { recursive: true });
await cp('scripts/node-http-adapter.mjs', 'dist/node-http-adapter.mjs');
process.stdout.write('Built dist/server from platform adapters.\n');
