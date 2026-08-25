/**
 * scripts/env.mjs —— 极简 .env 加载器（零依赖，不覆盖已存在的环境变量）。
 *
 * 用法：`import { loadDotEnv } from './env.mjs'; loadDotEnv();`
 * 直接 `node scripts/*.mjs` 运行时依赖它读取本地配置；
 * 通过 `just`（set dotenv-load）运行时由 just 注入，本函数为幂等兜底。
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * @param {string} [file] .env 路径，默认 <cwd>/.env
 * @returns {{ [key: string]: string }} 本次加载的键值
 */
export function loadDotEnv(file = path.join(process.cwd(), '.env')) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    return {};
  }
  const loaded = {};
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const eq = line.indexOf('=');
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    // 行内注释：剥离 " # ..."（带引号的值不剥离，避免误伤含 # 的字符串）
    if (!(value.startsWith('"') || value.startsWith("'"))) {
      const hashIdx = value.indexOf(' #');
      if (hashIdx >= 0) value = value.slice(0, hashIdx).trim();
    }
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      process.env[key] = value;
      loaded[key] = value;
    }
  }
  return loaded;
}
