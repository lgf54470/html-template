import { base64UrlDecode, base64UrlEncode, utf8 } from '../crypto/encoding.js';

const HEADER = Object.freeze({ alg: 'HS256', typ: 'FBSession' });
export const SESSION_DURATIONS = Object.freeze({
  '4h': 4 * 60 * 60,
  '8h': 8 * 60 * 60,
  '12h': 12 * 60 * 60,
  '24h': 24 * 60 * 60,
  '7d': 7 * 24 * 60 * 60,
  '14d': 14 * 24 * 60 * 60,
  '30d': 30 * 24 * 60 * 60,
  '90d': 90 * 24 * 60 * 60,
});
export const UNTIL_BROWSER_CLOSE = 'until-browser-close';

function cryptoApi() {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto API is unavailable');
  return globalThis.crypto;
}

function secretBytes(secret) {
  const bytes = base64UrlDecode(String(secret).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, ''));
  if (bytes.byteLength !== 32) throw new Error('AUTH_TOKEN_SECRET must contain 32 bytes');
  return bytes;
}

async function signingKey(secret) {
  return cryptoApi().subtle.importKey('raw', secretBytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function signature(value, secret) {
  const bytes = await cryptoApi().subtle.sign('HMAC', await signingKey(secret), utf8(value));
  return base64UrlEncode(new Uint8Array(bytes));
}

function sessionId() {
  return cryptoApi().randomUUID?.() ?? base64UrlEncode(cryptoApi().getRandomValues(new Uint8Array(16)));
}

export async function issueToken({ secret, duration, now = Math.floor(Date.now() / 1000), sid = sessionId() }) {
  if (!SESSION_DURATIONS[duration] && duration !== UNTIL_BROWSER_CLOSE) throw new Error('Invalid session duration');
  const payload = {
    sid,
    iat: now,
    dur: duration,
    exp: SESSION_DURATIONS[duration] ? now + SESSION_DURATIONS[duration] : null,
  };
  const encodedHeader = base64UrlEncode(utf8(JSON.stringify(HEADER)));
  const encodedPayload = base64UrlEncode(utf8(JSON.stringify(payload)));
  const content = `${encodedHeader}.${encodedPayload}`;
  return { token: `${content}.${await signature(content, secret)}`, expiresAt: payload.exp ? payload.exp * 1000 : null };
}

export async function verifyToken(token, { secret, now = Math.floor(Date.now() / 1000) } = {}) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedPayload, received] = parts;
  const content = `${encodedHeader}.${encodedPayload}`;
  let expected;
  try { expected = await signature(content, secret); } catch { return null; }
  if (!constantTimeEqual(expected, received)) return null;
  try {
    const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(encodedHeader)));
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(encodedPayload)));
    if (header.alg !== HEADER.alg || header.typ !== HEADER.typ) return null;
    if (payload.exp !== null && (!Number.isFinite(payload.exp) || payload.exp <= now)) return null;
    return payload;
  } catch {
    return null;
  }
}

function constantTimeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string') return false;
  const length = Math.max(left.length, right.length);
  let difference = left.length ^ right.length;
  for (let index = 0; index < length; index += 1) difference |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  return difference === 0;
}
