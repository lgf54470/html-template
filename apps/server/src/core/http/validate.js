/**
 * core/http/validate.js —— 极简参数校验工具（routes.js 专用，不写 SQL/业务）。
 *
 * 用法：在 routes.js 里校验 body/query，失败抛 validationError（400）。
 */

import { validationError } from './errors.js';

/** 解析 JSON body；非法 JSON 抛 400。 */
export async function readBody(c) {
  try {
    return await c.req.json();
  } catch {
    throw validationError({ body: 'invalid JSON body' });
  }
}

/** 必填非空字符串。 */
export function requiredString(value, name, { max = 10_000 } = {}) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw validationError({ [name]: `missing or empty` });
  }
  const v = value.trim();
  if (v.length > max) throw validationError({ [name]: `too long (max ${max})` });
  return v;
}

/** 可选字符串（undefined/null 返回默认值）。 */
export function optionalString(value, name, { max = 10_000, fallback = '' } = {}) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string') throw validationError({ [name]: `must be a string` });
  const v = value.trim();
  if (v.length > max) throw validationError({ [name]: `too long (max ${max})` });
  return v;
}

/** 必填字符串数组。 */
export function requiredStringArray(value, name, { max = 100 } = {}) {
  if (!Array.isArray(value) || value.some((x) => typeof x !== 'string' || !x.trim())) {
    throw validationError({ [name]: `must be a non-empty array of strings` });
  }
  if (value.length > max) throw validationError({ [name]: `too many items (max ${max})` });
  return [...new Set(value.map((x) => x.trim()))];
}

/** 可选字符串数组。 */
export function optionalStringArray(value, name, { max = 100 } = {}) {
  if (value === undefined || value === null) return [];
  return requiredStringArray(value, name, { max });
}

/** 正整数（limit 类）。 */
export function optionalPositiveInt(value, name, { fallback = 20, max = 100 } = {}) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > max) {
    throw validationError({ [name]: `must be an integer between 1 and ${max}` });
  }
  return n;
}

/**
 * 游标编码/解码（ARCHITECTURE.md § 6.5 游标分页）。
 * 游标是 base64url(JSON 数组)，保证包含 created_at 与主键的复合键可安全传输。
 */
export function encodeCursor(parts) {
  return btoa(JSON.stringify(parts)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** 解码游标；非法返回 null。 */
export function decodeCursor(cursor) {
  if (typeof cursor !== 'string' || cursor.length > 512) return null;
  try {
    const b64 = cursor.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const parsed = JSON.parse(atob(b64 + pad));
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
