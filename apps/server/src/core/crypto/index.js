/**
 * core/crypto —— AES-256-GCM 字段级对称加密（ARCHITECTURE.md § 6.3）。
 *
 * - 算法：AES-256-GCM，密钥来自环境变量 APP_ENCRYPTION_KEY（32 字节 base64），永不入库。
 * - 实现：纯 Web Crypto（crypto.subtle），Node / 浏览器 / Workers / Deno 行为一致，零依赖。
 * - 存储格式：`{ "v": <密钥版本>, "iv": <base64>, "ct": <base64> }` 序列化为字符串。
 * - 密钥轮换：加密使用当前版本（ENCRYPTION_KEY_VERSION，默认 1）；解密按密文内 v 选择密钥：
 *   v === 当前版本 → APP_ENCRYPTION_KEY；否则尝试 APP_ENCRYPTION_KEY_OLD（上一版，用于平滑轮换）。
 * - 密码类字段用单向哈希（见 core/auth/password.js），本模块只处理“需要读回原文”的可逆加密。
 *
 * 用法：不要在 service/repository 里手写零散加解密，统一使用 encryptFields/decryptFields。
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

/** Uint8Array → base64（跨平台，避免 Buffer）。 */
export function bytesToBase64(bytes) {
  let bin = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

/** base64 → Uint8Array。 */
export function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** 解析 32 字节 base64 主密钥；非法时抛错（启动期即应暴露配置错误）。 */
export function parseKey(b64) {
  if (!b64) throw new Error('APP_ENCRYPTION_KEY is not set');
  const raw = base64ToBytes(b64);
  if (raw.length !== 32) throw new Error('APP_ENCRYPTION_KEY must be 32 bytes (base64)');
  return raw;
}

async function importKey(raw) {
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

function resolveEnvKeys(env, opts) {
  const envObj = typeof env === 'function' ? env() : env ?? {};
  return {
    encryptionKey: opts.encryptionKey ?? envObj.APP_ENCRYPTION_KEY,
    keyVersion: opts.keyVersion ?? envObj.ENCRYPTION_KEY_VERSION ?? '1',
    oldKey: opts.oldKey ?? envObj.APP_ENCRYPTION_KEY_OLD,
  };
}

async function encryptFieldWith(keys, plaintext) {
  const keyVersion = String(keys.keyVersion);
  const raw = parseKey(keys.encryptionKey);
  const key = await importKey(raw);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(String(plaintext)));
  return JSON.stringify({
    v: keyVersion,
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(cipher)),
  });
}

/**
 * 加密单个字符串字段。
 * @param {string} plaintext
 * @param {{ encryptionKey?: string; keyVersion?: string|number; oldKey?: string }} [opts] 便于测试注入；默认读环境变量
 * @returns {Promise<string>} 形如 {"v":1,"iv":"...","ct":"..."} 的 JSON 字符串
 */
export async function encryptField(plaintext, opts = {}) {
  const env = typeof process !== 'undefined' ? process.env : {};
  return encryptFieldWith(resolveEnvKeys(env, opts), plaintext);
}

async function decryptFieldWith(keys, payload) {
  let parsed;
  try {
    parsed = JSON.parse(payload);
  } catch {
    throw new Error('invalid encrypted payload');
  }
  if (!parsed || typeof parsed.v !== 'string' && typeof parsed.v !== 'number' || !parsed.iv || !parsed.ct) {
    throw new Error('invalid encrypted payload shape');
  }
  const currentVersion = String(keys.keyVersion);
  let raw;
  if (String(parsed.v) === currentVersion) {
    raw = parseKey(keys.encryptionKey);
  } else {
    raw = parseKey(keys.oldKey);
  }
  const key = await importKey(raw);
  const iv = base64ToBytes(parsed.iv);
  const ct = base64ToBytes(parsed.ct);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return dec.decode(plain);
}

/**
 * 解密单个字符串字段（密文为 encryptField 的输出格式）。
 * 密钥版本不匹配且无旧密钥时抛错。
 * @param {string} payload
 * @param {{ encryptionKey?: string; keyVersion?: string|number; oldKey?: string }} [opts]
 * @returns {Promise<string>}
 */
export async function decryptField(payload, opts = {}) {
  const env = typeof process !== 'undefined' ? process.env : {};
  return decryptFieldWith(resolveEnvKeys(env, opts), payload);
}

/**
 * 批量加密记录中指定的字段（原地修改并返回新对象）。
 * @param {Record<string, unknown>} record
 * @param {string[]} fields 需要加密的字段名
 * @param {object} [opts] 透传给 encryptField（测试注入密钥用）
 * @returns {Promise<Record<string, unknown>>}
 */
export async function encryptFields(record, fields = [], opts) {
  const out = { ...record };
  for (const f of fields) {
    if (out[f] !== undefined && out[f] !== null) {
      out[f] = await encryptField(String(out[f]), opts);
    }
  }
  return out;
}

/**
 * 创建绑定到指定 env 的加密工具集（兼容 env 为“对象或函数”，适配 Workers 每请求 env）。
 * 生产默认读 process.env；测试/注入场景用 createCrypto(env) 传入自定义环境。
 * @param {Record<string, unknown>|(() => Record<string, unknown>)} env
 * @returns {{
 *   encryptField: (plaintext: string) => Promise<string>;
 *   decryptField: (payload: string) => Promise<string>;
 *   encryptFields: (record: object, fields: string[]) => Promise<object>;
 *   decryptFields: (record: object, fields: string[]) => Promise<object>;
 * }}
 */
export function createCrypto(env) {
  const keys = () => resolveEnvKeys(env, {});
  return {
    encryptField: (plaintext) => encryptFieldWith(keys(), plaintext),
    decryptField: (payload) => decryptFieldWith(keys(), payload),
    encryptFields: async (record, fields) => {
      const out = { ...record };
      for (const f of fields) {
        if (out[f] !== undefined && out[f] !== null) out[f] = await encryptFieldWith(keys(), String(out[f]));
      }
      return out;
    },
    decryptFields: async (record, fields) => {
      const out = { ...record };
      for (const f of fields) {
        if (out[f] !== undefined && out[f] !== null) out[f] = await decryptFieldWith(keys(), String(out[f]));
      }
      return out;
    },
  };
}

/**
 * 批量解密记录中指定的字段（原地修改并返回新对象）。
 * @param {Record<string, unknown>} record
 * @param {string[]} fields
 * @param {object} [opts] 透传给 decryptField（测试注入密钥用）
 * @returns {Promise<Record<string, unknown>>}
 */
export async function decryptFields(record, fields = [], opts) {
  const out = { ...record };
  for (const f of fields) {
    if (out[f] !== undefined && out[f] !== null) {
      out[f] = await decryptField(String(out[f]), opts);
    }
  }
  return out;
}
