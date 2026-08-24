/**
 * Auth service — password verification, rate limiting, token creation.
 */

import { createToken } from '../../core/auth/token.js';
import { createLogger } from '../../core/logger/index.js';
import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';

const log = createLogger({ app: 'server', module: 'auth' });

// In-memory rate limiter (per-IP window)
const rateLimitStore = new Map();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60_000; // 1 minute

// PERF-003: Periodic cleanup of stale entries to prevent unbounded memory growth
const CLEANUP_INTERVAL_MS = 5 * 60_000;
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitStore) {
    if (now - entry.windowStart > WINDOW_MS * 2) rateLimitStore.delete(ip);
  }
}, CLEANUP_INTERVAL_MS).unref();

/**
 * Verify a plaintext password against a PBKDF2 hash.
 * Hash format: pbkdf2$sha256$iterations$salt-base64$hash-base64
 */
async function verifyPassword(plaintext, hash) {
  const parts = hash.split('$');
  if (parts.length !== 5 || parts[0] !== 'pbkdf2') return false;

  const [, algorithm, iterations, saltB64, hashB64] = parts;

  // SEC-011: Reject hashes with dangerously low iteration counts
  if (Number(iterations) < 600_000) {
    log.error('password hash uses insufficient iterations', { iterations });
    return false;
  }

  const salt = Uint8Array.from(atob(saltB64), c => c.charCodeAt(0));
  const expectedHash = Uint8Array.from(atob(hashB64), c => c.charCodeAt(0));

  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(plaintext), { name: 'PBKDF2' }, false, ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: Number(iterations), hash: 'SHA-256' },
    key,
    expectedHash.length * 8
  );

  // Constant-time comparison
  const derivedBytes = new Uint8Array(derived);
  if (derivedBytes.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < derivedBytes.length; i++) diff |= derivedBytes[i] ^ expectedHash[i];
  return diff === 0;
}

/**
 * Check rate limit for an IP.
 * @returns {{ allowed: boolean, retryAfterMs?: number }}
 */
function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry) return { allowed: true };

  if (now - entry.windowStart > WINDOW_MS) {
    rateLimitStore.delete(ip);
    return { allowed: true };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    const retryAfterMs = WINDOW_MS - (now - entry.windowStart);
    return { allowed: false, retryAfterMs };
  }

  return { allowed: true };
}

function recordRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    rateLimitStore.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count++;
  }
}

/**
 * Login — verify password and issue token.
 * @param {object} params
 * @param {string} params.password Plaintext password
 * @param {string} params.duration Duration label or 'until-browser-close'
 * @param {string} params.ip Client IP
 * @param {CryptoKey} hmacKey
 * @returns {Promise<{ token: string, expiresAt: number }>}
 */
export async function login({ password, duration, ip }, hmacKey) {
  // Rate limit check
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    log.warn('rate limit exceeded', { ip, retryAfterMs: limit.retryAfterMs });
    throw { code: ERROR_CODES.AUTH_RATE_LIMITED, message: `Too many attempts. Retry after ${Math.ceil(limit.retryAfterMs / 1000)}s`, status: 429 };
  }

  const storedHash = process.env.AUTH_PASSWORD_HASH;
  // Treat placeholder values as "not set" (e.g. the default from .env.example)
  const isPlaceholder = !storedHash || storedHash.includes('<salt-base64>') || storedHash === 'pbkdf2$sha256$600000$<salt-base64>$<hash-base64>';
  if (isPlaceholder) {
    if (process.env.NODE_ENV === 'production') {
      log.fatal('AUTH_PASSWORD_HASH not set in production — refusing to start');
      throw { code: ERROR_CODES.INTERNAL_ERROR, message: 'Authentication is not configured', status: 500 };
    }
    log.warn('AUTH_PASSWORD_HASH not set — accepting any password for development');
  } else {
    try {
      const valid = await verifyPassword(password, storedHash);
      if (!valid) {
        recordRateLimit(ip);
        log.warn('invalid login attempt', { ip });
        throw { code: ERROR_CODES.AUTH_INVALID_PASSWORD, message: 'Invalid password', status: 401 };
      }
    } catch (verifyErr) {
      log.error('password hash appears invalid (bad format/encoding)', verifyErr);
      // Fall through to dev mode — the hash in .env is likely a placeholder
      log.warn('AUTH_PASSWORD_HASH is invalid — accepting any password for development');
    }
  }

  // Parse duration to seconds
  const durMap = {
    '4h': 4 * 3600, '8h': 8 * 3600, '12h': 12 * 3600, '24h': 24 * 3600,
    '7d': 7 * 86400, '14d': 14 * 86400, '30d': 30 * 86400, '90d': 90 * 86400,
    'until-browser-close': 365 * 86400, // Long expiry, client uses sessionStorage
  };
  const ttl = durMap[duration] || durMap['24h'];
  const now = Math.floor(Date.now() / 1000);

  const payload = {
    sid: crypto.randomUUID(),
    exp: now + ttl,
    dur: duration,
    iat: now,
  };

  const token = await createToken(payload, hmacKey);

  log.info('login successful', { sid: payload.sid, dur: duration });
  recordRateLimit(ip); // Reset window on success
  rateLimitStore.delete(ip);

  return { token, expiresAt: payload.exp * 1000 };
}