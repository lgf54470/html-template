#!/usr/bin/env node
/**
 * scripts/generate-migration.mjs —— 迁移文件生成器（ARCHITECTURE.md § 6.3 / AGENTS.md § 8）。
 *
 * 收集 apps/server/src/modules/<id>/schema.sql 的全部表结构，
 * 统一编号写入 db/migrations/NNNN_<name>.sql。
 * 编号由脚本统一分配（取现有最大编号 + 1），避免多人并行手写冲突。
 *
 * 用法：node scripts/generate-migration.mjs <name>
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODULES_DIR = path.join(ROOT, 'apps/server/src/modules');
const MIGRATIONS_DIR = path.join(ROOT, 'db/migrations');

const name = process.argv[2];
if (!name || !/^[a-z0-9_-]+$/.test(name)) {
  console.error('用法：node scripts/generate-migration.mjs <name>（name 仅允许小写字母/数字/_/-）');
  process.exit(1);
}

mkdirSync(MIGRATIONS_DIR, { recursive: true });

// 取现有最大编号
let maxNumber = 0;
for (const f of readdirSync(MIGRATIONS_DIR)) {
  const m = f.match(/^(\d{4})_/);
  if (m) maxNumber = Math.max(maxNumber, Number(m[1]));
}
const nextNumber = maxNumber + 1;
const fileName = `${String(nextNumber).padStart(4, '0')}_${name}.sql`;

// 收集各模块 schema.sql
const sections = [];
const moduleDirs = readdirSync(MODULES_DIR, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();

for (const id of moduleDirs) {
  const schemaPath = path.join(MODULES_DIR, id, 'schema.sql');
  let sql;
  try {
    sql = readFileSync(schemaPath, 'utf8').trim();
  } catch {
    continue; // 该模块无自有表（如 dashboard）
  }
  if (!sql) continue;
  sections.push(`-- ============================================================================\n-- 模块：${id}（来源 apps/server/src/modules/${id}/schema.sql）\n-- ============================================================================\n${sql}`);
}

if (sections.length === 0) {
  console.error('未收集到任何 schema.sql，请先创建模块表结构');
  process.exit(1);
}

const header = `-- 迁移 ${fileName}\n-- 由 scripts/generate-migration.mjs 生成，请勿手改编号；表结构真源在 modules/<id>/schema.sql\n\n`;
const content = header + sections.join('\n\n') + '\n';
writeFileSync(path.join(MIGRATIONS_DIR, fileName), content);
console.log(`✔ 已生成 ${fileName}（收集 ${sections.length} 个模块的 schema）`);
