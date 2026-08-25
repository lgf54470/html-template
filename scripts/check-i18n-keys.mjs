#!/usr/bin/env node
/**
 * scripts/check-i18n-keys.mjs —— i18n 键完整性检查（AGENTS.md § 17）。
 *
 * 对每个语言目录（core/i18n/locales 与每个模块的 locales 子目录）：
 * 三个语言文件的键集合（深展平）必须完全一致，不允许缺键/多键。
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOCALES = ['zh-CN', 'zh-TW', 'en'];
const errors = [];

function err(message) {
  errors.push(message);
}

/** 深展平对象为点路径键集合。 */
function flatten(obj, prefix = '', out = new Set()) {
  for (const [key, value] of Object.entries(obj)) {
    const k = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, k, out);
    } else {
      out.add(k);
    }
  }
  return out;
}

function loadLocaleFile(dir, locale) {
  const p = path.join(dir, `${locale}.json`);
  if (!statSync(p, { throwIfNoEntry: false })) {
    err(`${path.relative(ROOT, dir)}: 缺少 ${locale}.json`);
    return new Set();
  }
  try {
    return flatten(JSON.parse(readFileSync(p, 'utf8')));
  } catch (e) {
    err(`${path.relative(ROOT, p)}: JSON 解析失败 — ${e.message}`);
    return new Set();
  }
}

function checkDir(dir, label) {
  const sets = {};
  for (const locale of LOCALES) sets[locale] = loadLocaleFile(dir, locale);
  const baseline = sets[LOCALES[0]];
  for (const locale of LOCALES.slice(1)) {
    const diff = [...sets[locale]].filter((k) => !baseline.has(k));
    const missing = [...baseline].filter((k) => !sets[locale].has(k));
    for (const k of diff) err(`${label} ${locale}.json 多出键：${k}`);
    for (const k of missing) err(`${label} ${locale}.json 缺少键：${k}`);
  }
}

// core 语言目录
checkDir(path.join(ROOT, 'apps/web/src/core/i18n/locales'), 'core/i18n');

// 各模块语言目录
const modulesDir = path.join(ROOT, 'apps/web/src/modules');
for (const entry of readdirSync(modulesDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const localesDir = path.join(modulesDir, entry.name, 'locales');
  if (statSync(localesDir, { throwIfNoEntry: false })) {
    checkDir(localesDir, `modules/${entry.name}`);
  }
}

if (errors.length > 0) {
  for (const e of errors) console.error(`✖  ${e}`);
  console.error(`\ni18n 键检查失败：${errors.length} 个问题`);
  process.exit(1);
}
console.log('✔ i18n 键检查通过');
