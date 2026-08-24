/**
 * Auth utilities — token signing/verification, HMAC-SHA256.
 * Uses Web Crypto API (available in Node 22+, Workers, Deno).
 */

const ENCODER = new TextEncoder();
// SEC-010: In-process token revocation blacklist (cleared on restart)
const revokedTokens = new Map();

export function revokeToken(sid) {
  revokedTokens.set(sid, Date.now());
}

export function isTokenRevoked(sid) {
  return revokedTokens.has(sid);
}

function base64url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlToBytes(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0));
}

/**
 * Import a raw HMAC key from a base64 secret.
 * @param {string} base64Secret
 * @returns {Promise<CryptoKey>}
 */
export async function importHmacKey(base64Secret) {
  const raw = base64urlToBytes(base64Secret);
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/**
 * Sign a payload (header.payload) with HMAC-SHA256.
 * @param {string} headerPayload "header.payload"
 * @param {CryptoKey} key
 * @returns {Promise<string>} base64url signature
 */
export async function sign(headerPayload, key) {
  const sig = await crypto.subtle.sign('HMAC', key, ENCODER.encode(headerPayload));
  return base64url(sig);
}

/**
 * Verify an HMAC-SHA256 signature.
 * @param {string} headerPayload
 * @param {string} signature base64url
 * @param {CryptoKey} key
 * @returns {Promise<boolean>}
 */
export async function verify(headerPayload, signature, key) {
  const sigBytes = base64urlToBytes(signature);
  return crypto.subtle.verify('HMAC', key, sigBytes, ENCODER.encode(headerPayload));
}

/**
 * Create a session token.
 * @param {{ exp: number, sid: string, dur: string }} payload
 * @param {CryptoKey} key
 * @returns {Promise<string>} "header.payload.signature"
 */
export async function createToken(payload, key) {
  const header = base64url(ENCODER.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = base64url(ENCODER.encode(JSON.stringify(payload)));
  const signature = await sign(`${header}.${body}`, key);
  return `${header}.${body}.${signature}`;
}

/**
 * Parse and verify a session token.
 * @param {string} token "header.payload.signature"
 * @param {CryptoKey} key
 * @returns {Promise<object|null>} Decoded payload or null if invalid/expired
 */
export async function verifyToken(token, key) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts;
    const valid = await verify(`${header}.${body}`, signature, key);
    if (!valid) return null;
    const payload = JSON.parse(DECODER.decode(base64urlToBytes(body)));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    // SEC-010: Check revocation blacklist
    if (payload.sid && isTokenRevoked(payload.sid)) return null;
    return payload;
  } catch {
    return null;
  }
}

const DECODER = new TextDecoder();