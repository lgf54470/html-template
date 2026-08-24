import { base64Decode, base64Encode, utf8 } from './encoding.js';

function cryptoApi() {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto API is unavailable');
  return globalThis.crypto;
}

function readEnv(env, name) {
  return env?.[name] ?? globalThis.process?.env?.[name];
}

function keyConfig(env) {
  const currentVersion = Number(readEnv(env, 'ENCRYPTION_KEY_VERSION') ?? 1);
  const keys = new Map([[currentVersion, readEnv(env, 'APP_ENCRYPTION_KEY')]]);
  const oldKey = readEnv(env, 'APP_ENCRYPTION_KEY_OLD');
  if (oldKey && currentVersion > 1) keys.set(currentVersion - 1, oldKey);
  if (!keys.get(currentVersion)) throw new Error('APP_ENCRYPTION_KEY is not configured');
  return { currentVersion, keys };
}

async function importKey(encoded) {
  const raw = base64Decode(encoded);
  if (raw.byteLength !== 32) throw new Error('APP_ENCRYPTION_KEY must contain 32 bytes');
  return cryptoApi().subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptField(value, env = {}) {
  if (value === null || value === undefined) return value;
  const { currentVersion, keys } = keyConfig(env);
  const iv = cryptoApi().getRandomValues(new Uint8Array(12));
  const encrypted = await cryptoApi().subtle.encrypt({ name: 'AES-GCM', iv }, await importKey(keys.get(currentVersion)), utf8(String(value)));
  return JSON.stringify({ v: currentVersion, iv: base64Encode(iv), ct: base64Encode(new Uint8Array(encrypted)) });
}

export async function decryptField(value, env = {}) {
  if (value === null || value === undefined) return value;
  const parsed = typeof value === 'string' ? JSON.parse(value) : value;
  const { keys } = keyConfig(env);
  const key = keys.get(Number(parsed.v));
  if (!key) throw new Error(`Encryption key version ${parsed.v} is unavailable`);
  const decrypted = await cryptoApi().subtle.decrypt({ name: 'AES-GCM', iv: base64Decode(parsed.iv) }, await importKey(key), base64Decode(parsed.ct));
  return new TextDecoder().decode(decrypted);
}

export async function encryptFields(record, fields, env = {}) {
  const result = { ...record };
  for (const field of fields) result[field] = await encryptField(result[field], env);
  return result;
}

export async function decryptFields(record, fields, env = {}) {
  const result = { ...record };
  for (const field of fields) result[field] = await decryptField(result[field], env);
  return result;
}
