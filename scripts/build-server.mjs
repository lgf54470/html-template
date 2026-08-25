#!/usr/bin/env node
/**
 * scripts/build-server.mjs —— 后端“构建”（无打包器，仅目录拷贝）。
 *
 * dist/server 结构与仓库一致，因此 entry.node.js 里对
 * ../../scripts/node-http-adapter.mjs 与 ../../../../packages/contracts 的相对 import 全部成立。
 * 同时拷贝 db/migrations（供容器内 just db:migrate）。
 */

import { cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist/server');

mkdirSync(DIST, { recursive: true });

const filter = (src) => !src.includes('/tests/') && !src.endsWith('.test.js');

cpSync(path.join(ROOT, 'apps/server'), path.join(DIST, 'apps/server'), { recursive: true, filter });
cpSync(path.join(ROOT, 'packages'), path.join(DIST, 'packages'), { recursive: true, filter });
cpSync(path.join(ROOT, 'scripts'), path.join(DIST, 'scripts'), { recursive: true, filter });
cpSync(path.join(ROOT, 'db/migrations'), path.join(DIST, 'db/migrations'), { recursive: true });

console.log('✔ 后端构建完成 → dist/server');
