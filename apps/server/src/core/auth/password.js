/**
 * core/auth/password.js —— 网关密码单向哈希（PBKDF2-SHA256，ARCHITECTURE.md § 6.4）。
 *
 * 密码绝不走 core/crypto 的 AES-GCM（可逆加密不适用于口令），而是单向哈希。
 * 存储格式：`pbkdf2$sha256$<iterations>$<salt-base64>$<hash-base64>`
 * 验证使用常数时间比较，防止时序侧信道。
 *
 * 平台说明：crypto.subtle + atob/btoa 在 Node / Workers / Deno 均可用，零依赖。
 */

const enc = new TextEncoder();

/** 常数时间比较两个字节串（长度不同直接失败，长度相同逐字节异或）。 */
export function constantTimeEqual(a, b) {
  const ua = a instanceof Uint8Array ? a : enc.encode(String(a));
  const ub = b instanceof Uint8Array ? b : enc.encode(String(b));
  if (ua.length !== ub.length) return false;
  let diff = 0;
  for (let i = 0; i < ua.length; i += 1) diff |= ua[i] ^ ub[i];
  return diff === 0;
}

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function derive(password, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256,
  );
  return new Uint8Array(bits);
}

/**
 * 生成密码哈希串。
 * @param {string} password
 * @param {{ iterations?: number }} [opts]
 * @returns {Promise<string>}
 */
export async function hashPassword(password, { iterations = 600_000 } = {}) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('password must be a non-empty string');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt, iterations);
  return `pbkdf2$sha256$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(hash)}`;
}

/**
 * 校验明文密码是否匹配存储哈希串。
 * @param {string} password
 * @param {string} stored 形如 pbkdf2$sha256$600000$salt$hash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 5 || parts[0] !== 'pbkdf2' || parts[1] !== 'sha256') return false;
  const iterations = Number(parts[2]);
  if (!Number.isInteger(iterations) || iterations <= 0) return false;
  let salt;
  let expected;
  try {
    salt = base64ToBytes(parts[3]);
    expected = base64ToBytes(parts[4]);
  } catch {
    return false;
  }
  try {
    const actual = await derive(password, salt, iterations);
    return constantTimeEqual(actual, expected);
  } catch {
    return false;
  }
}
