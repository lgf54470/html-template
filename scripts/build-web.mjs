#!/usr/bin/env node
/**
 * scripts/build-web.mjs —— 前端“构建”（ARCHITECTURE.md § 5.8，无打包器）。
 *
 * 策略：不转译、不合并、不做树摇，仅
 *   1. 拷贝 apps/web（src + public）与 packages/contracts 到 dist/web；
 *   2. 按“根目录”做资源指纹化：对 apps/web/src 与 packages 两个根分别计算内容哈希，
 *      整体放进 /static/<hash>/ 下（保持目录结构），因此文件内部的相对 import 全部仍然成立；
 *   3. 重写 index.html 中 /apps/ 与 /packages/ 的引用为 /static/<hash>/ 前缀；
 *   4. 产出体积报告（docs/perf 引用）。
 *
 * 缓存语义：/static/* immutable（1 年）；/index.html no-cache。
 */

import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist/web');

function hashDir(dir) {
  const hash = createHash('sha1');
  function walk(d) {
    const entries = readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entries) {
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile() && !e.name.endsWith('.test.js')) {
        hash.update(e.name);
        hash.update(readFileSync(full));
      }
    }
  }
  walk(dir);
  return hash.digest('hex').slice(0, 10);
}

function collectSizes(dir, sizes = {}) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) collectSizes(full, sizes);
    else if (e.isFile()) {
      const rel = path.relative(DIST, full).split(path.sep).join('/');
      sizes[rel] = statSync(full).size;
    }
  }
  return sizes;
}

// 1. 清空并拷贝
mkdirSync(DIST, { recursive: true });
cpSync(path.join(ROOT, 'apps/web'), path.join(DIST, 'apps/web'), { recursive: true, filter: (src) => !src.includes('/tests/') });
cpSync(path.join(ROOT, 'packages'), path.join(DIST, 'packages'), { recursive: true });

// 2. 指纹化
const webHash = hashDir(path.join(ROOT, 'apps/web/src'));
const pkgHash = hashDir(path.join(ROOT, 'packages'));
const staticDir = path.join(DIST, 'static');

cpSync(path.join(ROOT, 'apps/web'), path.join(staticDir, webHash, 'apps/web'), { recursive: true, filter: (src) => !src.includes('/tests/') });
cpSync(path.join(ROOT, 'packages'), path.join(staticDir, pkgHash, 'packages'), { recursive: true });

// 3. 重写 index.html
const indexSrc = path.join(ROOT, 'apps/web/index.html');
let html = readFileSync(indexSrc, 'utf8');
html = html.replaceAll('/apps/', `/static/${webHash}/apps/`);
html = html.replaceAll('/packages/', `/static/${pkgHash}/packages/`);
writeFileSync(path.join(DIST, 'index.html'), html);

// 4. 体积报告
const sizes = collectSizes(path.join(staticDir, webHash, 'apps/web/src'));
const totalJs = Object.entries(sizes)
  .filter(([k]) => k.endsWith('.js'))
  .reduce((sum, [, v]) => sum + v, 0);
const coreSharedLayout = Object.entries(sizes)
  .filter(([k]) => k.endsWith('.js') && (k.includes('/core/') || k.includes('/shared/') || k.includes('/layout/') || k === 'main.js' || k === 'app.js'))
  .reduce((sum, [, v]) => sum + v, 0);
const report = {
  webHash,
  pkgHash,
  totalJsBytes: totalJs,
  firstScreenJsBytes: coreSharedLayout,
  modules: Object.fromEntries(
    Object.entries(sizes)
      .filter(([k]) => k.includes('/modules/') && k.endsWith('.js'))
      .map(([k, v]) => [k, v]),
  ),
  generatedAt: new Date().toISOString(),
};
writeFileSync(path.join(ROOT, 'size-report.json'), JSON.stringify(report, null, 2));

console.log(`✔ 前端构建完成 → dist/web（webHash=${webHash} pkgHash=${pkgHash}）`);
console.log(`  首屏 JS（core+shared+layout）: ${(coreSharedLayout / 1024).toFixed(1)} KB`);
console.log(`  总 JS: ${(totalJs / 1024).toFixed(1)} KB`);
