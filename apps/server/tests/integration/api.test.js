/**
 * Integration tests — Hono app.request() with real middleware chain.
 * Tests auth, health, dashboard, settings endpoints end-to-end.
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

describe('API — Health endpoint', () => {
  it('returns healthy status', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();
    const res = await app.request('/api/health');
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.data.status, 'healthy');
  });

  it('includes X-Trace-Id header', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();
    const res = await app.request('/api/health');
    const traceId = res.headers.get('X-Trace-Id');
    assert.ok(traceId);
    assert.ok(traceId.length > 10);
  });
});

describe('API — Auth login', () => {
  it('rejects login without body', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.ok, false);
  });

  it('returns token on valid login (dev mode — no password hash set)', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test', duration: '24h' }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.ok(body.data.token);
    assert.ok(body.data.expiresAt);
  });

  it('generates tokens that start with base64url header', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();
    const res = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'x', duration: '7d' }),
    });
    const body = await res.json();
    // JWT-like: header.payload.signature
    const parts = body.data.token.split('.');
    assert.equal(parts.length, 3);
    // Header should be decodable base64url
    const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
    assert.equal(header.typ, 'JWT');
    assert.equal(header.alg, 'HS256');
  });
});

describe('API — Authentication required', () => {
  it('rejects protected routes without token', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();
    const res = await app.request('/api/dashboard');
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.ok, false);
    assert.equal(body.error.code, 'AUTH_REQUIRED');
  });

  it('rejects protected routes with invalid token', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();
    const res = await app.request('/api/dashboard', {
      headers: { 'X-Auth-Password': 'invalid.token.here' },
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.ok(body.error.code === 'AUTH_TOKEN_INVALID' || body.error.code === 'AUTH_REQUIRED');
  });

  it('accepts protected routes with valid token', async () => {
    const { createApp } = await import('../../src/app.js');
    const app = await createApp();

    // First, login to get a valid token
    const loginRes = await app.request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'test', duration: '24h' }),
    });
    const loginBody = await loginRes.json();
    const token = loginBody.data.token;

    // Now access protected route
    const res = await app.request('/api/dashboard', {
      headers: { 'X-Auth-Password': token },
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.ok(body.data.notes !== undefined);
    assert.ok(body.data.chat !== undefined);
  });
});

describe('API — Settings CRUD', () => {
  let app;
  let token;

  beforeEach(async () => {
    if (!app) {
      const { createApp } = await import('../../src/app.js');
      const { getDb } = await import('../../src/core/adapters/db/index.js');
      app = await createApp();

      // Ensure app_settings table exists (migration for integration test)
      try {
        const db = await getDb();
        await db.run('CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, is_encrypted INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT (unixepoch()))');
      } catch { /* table already exists */ }

      const loginRes = await app.request('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'test', duration: '24h' }),
      });
      const loginBody = await loginRes.json();
      token = loginBody.data.token;
    }
  });

  const authHeaders = () => ({ 'X-Auth-Password': token, 'Content-Type': 'application/json' });

  it('PUT creates a setting', async () => {
    const key = 'test:unit-test-' + Date.now();
    const res = await app.request(`/api/settings/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ value: 'hello', isEncrypted: false }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.data.key, key);
    assert.equal(body.data.value, 'hello');
  });

  it('GET lists settings', async () => {
    const res = await app.request('/api/settings', {
      headers: authHeaders(),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.ok(Array.isArray(body.data));
  });

  it('GET by key returns the setting', async () => {
    const key = 'test:get-' + Date.now();
    // Create first
    await app.request(`/api/settings/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ value: 'value-42', isEncrypted: false }),
    });
    // Read back
    const res = await app.request(`/api/settings/${encodeURIComponent(key)}`, {
      headers: authHeaders(),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.data.key, key);
    assert.equal(body.data.value, 'value-42');
  });

  it('GET by key returns 404 for missing key', async () => {
    const res = await app.request('/api/settings/nonexistent-key-xyz', {
      headers: authHeaders(),
    });
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.ok, false);
  });

  it('DELETE removes a setting', async () => {
    const key = 'test:del-' + Date.now();
    // Create
    await app.request(`/api/settings/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ value: 'temp' }),
    });
    // Delete
    const delRes = await app.request(`/api/settings/${encodeURIComponent(key)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    assert.equal(delRes.status, 200);
    // Verify deleted
    const getRes = await app.request(`/api/settings/${encodeURIComponent(key)}`, {
      headers: authHeaders(),
    });
    assert.equal(getRes.status, 404);
  });
});