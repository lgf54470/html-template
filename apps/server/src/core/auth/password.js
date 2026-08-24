import { base64Decode, utf8 } from '../crypto/encoding.js';

function cryptoApi() {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto API is unavailable');
  return globalThis.crypto;
}

export async function verifyPassword(password, encoded) {
  const [algorithm, digest, iterationsText, saltText, hashText] = String(encoded ?? '').split('$');
  if (algorithm !== 'pbkdf2' || digest !== 'sha256') return false;
  const iterations = Number(iterationsText);
  if (!Number.isSafeInteger(iterations) || iterations < 100_000 || iterations > 2_000_000) return false;
  let salt;
  let expected;
  try {
    salt = base64Decode(saltText ?? '');
    expected = base64Decode(hashText ?? '');
  } catch {
    return false;
  }
  if (salt.length < 8 || expected.length !== 32) return false;
  const key = await cryptoApi().subtle.importKey('raw', utf8(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await cryptoApi().subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, expected.length * 8);
  return constantTimeEqual(new Uint8Array(bits), expected);
}

function constantTimeEqual(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index];
  return difference === 0;
}
