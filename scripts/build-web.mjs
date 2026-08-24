/**
 * Build Web — production build for frontend (file hashing + copy).
 *
 * Usage: node scripts/build-web.mjs
 */

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { resolve, relative, dirname, extname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const SRC = resolve(ROOT, 'apps/web');
const DIST = resolve(ROOT, 'dist/web');

function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

function hashFile(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex').substring(0, 8);
}

function copyDir(src, dst, renameFn) {
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const srcPath = resolve(src, entry.name);
    const dstName = renameFn ? renameFn(entry.name, srcPath) : entry.name;
    const dstPath = resolve(dst, dstName);

    if (entry.isDirectory()) {
      ensureDir(dstPath);
      copyDir(srcPath, dstPath, renameFn);
    } else {
      ensureDir(dirname(dstPath));
      copyFileSync(srcPath, dstPath);
    }
  }
}

function build() {
  console.log('Building web...');

  ensureDir(DIST);

  // Clean dist
  try { rmSync(DIST, { recursive: true, force: true }); } catch { /* ok */ }
  ensureDir(DIST);

  // Simple copy of all files
  copyDir(SRC, DIST);

  // Rewrite index.html to point to hashed assets
  const indexPath = resolve(DIST, 'index.html');
  if (existsSync(indexPath)) {
    let html = readFileSync(indexPath, 'utf-8');
    // Add cache-control meta
    html = html.replace('</head>', '<meta http-equiv="Cache-Control" content="no-cache">\n</head>');
    writeFileSync(indexPath, html);
  }

  console.log('✅ Web build complete: dist/web/');
}

build();