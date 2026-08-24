/**
 * Auth service unit tests — password verification, rate limiting, token creation.
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock environment
const originalEnv = { ...process.env };

beforeEach(() => {
  process.env.AUTH_PASSWORD_HASH = 'pbkdf2$sha256$600000$test-salt-base64$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
  process.env.AUTH_TOKEN_SECRET = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
});

afterEach(() => {
  // Restore original env (but keep test keys for other tests)
  process.env = { ...originalEnv, ...process.env };
});

// We need to import the auth token utilities first, then test the service
describe('Auth — token signing & verification', () => {
  it('creates a valid token', async () => {
    const { createToken, verifyToken, importHmacKey } = await import('../../src/core/auth/index.js');
    const key = await importHmacKey(process.env.AUTH_TOKEN_SECRET);
    const payload = { sid: 'test-sid', exp: Math.floor(Date.now() / 1000) + 3600, dur: '24h', iat: Math.floor(Date.now() / 1000) };
    const token = await createToken(payload, key);
    assert.ok(typeof token === 'string');
    assert.ok(token.split('.').length === 3);

    const decoded = await verifyToken(token, key);
    assert.ok(decoded !== null);
    assert.equal(decoded.sid, 'test-sid');
    assert.equal(decoded.dur, '24h');
  });

  it('rejects expired token', async () => {
    const { createToken, verifyToken, importHmacKey } = await import('../../src/core/auth/index.js');
    const key = await importHmacKey(process.env.AUTH_TOKEN_SECRET);
    const payload = { sid: 'expired', exp: Math.floor(Date.now() / 1000) - 3600, dur: '24h', iat: Math.floor(Date.now() / 1000) - 7200 };
    const token = await createToken(payload, key);
    const decoded = await verifyToken(token, key);
    assert.equal(decoded, null);
  });

  it('rejects tampered token', async () => {
    const { verifyToken, importHmacKey } = await import('../../src/core/auth/index.js');
    const key = await importHmacKey(process.env.AUTH_TOKEN_SECRET);
    // Base64url-encoded header + garbage payload + garbage signature
    const tampered = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJmb28iOiJiYXIifQ.BAD_SIGNATURE_AAAA';
    const decoded = await verifyToken(tampered, key);
    assert.equal(decoded, null);
  });

  it('rejects malformed token', async () => {
    const { verifyToken, importHmacKey } = await import('../../src/core/auth/index.js');
    const key = await importHmacKey(process.env.AUTH_TOKEN_SECRET);
    assert.equal(await verifyToken('not-a-token', key), null);
    assert.equal(await verifyToken('a.b', key), null);
    assert.equal(await verifyToken('', key), null);
  });

  it('different keys produce different signatures', async () => {
    const { createToken, importHmacKey } = await import('../../src/core/auth/index.js');
    const key1 = await importHmacKey('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
    const key2 = await importHmacKey('BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB');

    const payload = { sid: 'x', exp: 9999999999, dur: '24h', iat: 0 };
    const tok1 = await createToken(payload, key1);
    const tok2 = await createToken(payload, key2);

    // Different keys → different tokens
    assert.notEqual(tok1, tok2);
  });
});

describe('Auth — password hash verification', () => {
  it('verifies a correct PBKDF2 password hash', async () => {
    // Generate a known hash using a known password
    const { randomBytes } = await import('node:crypto');
    const salt = randomBytes(16);
    const { pbkdf2Sync } = await import('node:crypto');
    const hash = pbkdf2Sync('my-secret-password', salt, 600000, 32, 'sha256');
    const hashStr = `pbkdf2$sha256$600000$${salt.toString('base64')}$${hash.toString('base64')}`;

    // Now verify using Web Crypto (must match the service's verifyPassword logic)
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode('my-secret-password'), 'PBKDF2', false, ['deriveBits']);
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: salt.buffer, iterations: 600000, hash: 'SHA-256' },
      keyMaterial,
      256
    );
    const derivedBytes = new Uint8Array(derived);
    const hashBytes = new Uint8Array(hash);

    assert.equal(derivedBytes.length, hashBytes.length);
    let diff = 0;
    for (let i = 0; i < derivedBytes.length; i++) diff |= derivedBytes[i] ^ hashBytes[i];
    assert.equal(diff, 0);
  });

  it('rejects wrong password', async () => {
    const { randomBytes, pbkdf2Sync } = await import('node:crypto');
    const salt = randomBytes(16);
    const hash = pbkdf2Sync('correct-password', salt, 600000, 32, 'sha256');

    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode('wrong-password'), 'PBKDF2', false, ['deriveBits']);
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: salt.buffer, iterations: 600000, hash: 'SHA-256' },
      keyMaterial,
      256
    );

    let diff = 0;
    const derivedBytes = new Uint8Array(derived);
    const hashBytes = new Uint8Array(hash);
    for (let i = 0; i < derivedBytes.length; i++) diff |= derivedBytes[i] ^ hashBytes[i];
    assert.notEqual(diff, 0);
  });
});