#!/usr/bin/env node
/**
 * scripts/hash-password.mjs —— 网关密码哈希生成器（README § 环境变量）。
 *
 * 用法：
 *   node scripts/hash-password.mjs                     # 交互式输入密码（不写 .env）
 *   node scripts/hash-password.mjs 'my-password'       # 直接传入（不写 .env）
 *   node scripts/hash-password.mjs -o 'my-password'    # 哈希后写入 .env 的 AUTH_PASSWORD_HASH
 *   node scripts/hash-password.mjs -o                  # 交互式输入 + 写入 .env
 *   node scripts/hash-password.mjs --overwrite 'my-password'  # -o 同义
 *   node scripts/hash-password.mjs --write-env 'my-password'  # 兼容旧用法
 *
 * 输出：pbkdf2$sha256$600000$<salt>$<hash>（PBKDF2-SHA256，单向哈希，不可逆）。
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { hashPassword } from '../apps/server/src/core/auth/password.js';
import { loadDotEnv } from './env.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function readPasswordFromPrompt() {
  const rl = readline.createInterface({ input, output });
  const password = await rl.question('请输入网关密码（输入不回显）：');
  rl.close();
  return password.trim();
}

async function main() {
  loadDotEnv();

  // 解析参数：位置参数中的非选项字符串为密码，-o / --overwrite / --write-env 为写入标记
  const args = process.argv.slice(2);
  const overwrite = args.some((a) => a === '-o' || a === '--overwrite' || a === '--write-env');
  const password = args.filter((a) => !a.startsWith('-'))[0];
  if (!password) password = await readPasswordFromPrompt();
  if (!password) {
    console.error('密码不能为空');
    process.exit(1);
  }
  const hash = await hashPassword(password);
  console.log(hash);

  if (overwrite) {
    const envFile = path.join(ROOT, '.env');
    let text = '';
    try {
      text = readFileSync(envFile, 'utf8');
    } catch {
      /* .env 不存在则新建 */
    }
    const lines = text.split('\n');
    const idx = lines.findIndex((l) => /^AUTH_PASSWORD_HASH=/.test(l.trim()));
    if (idx >= 0) {
      lines[idx] = `AUTH_PASSWORD_HASH=${hash}`;
    } else {
      lines.push(`AUTH_PASSWORD_HASH=${hash}`);
    }
    writeFileSync(envFile, lines.join('\n'));
    console.log('✔ 已写入 .env 的 AUTH_PASSWORD_HASH');
  }
}

await main();
