import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../src/app.js';
import { issueToken } from '../../src/core/auth/token.js';

const env = { AUTH_TOKEN_SECRET: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' };

test('health endpoint is public and returns standard success contract', async () => {
  const response = await createApp().request('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).ok, true);
  assert.match(response.headers.get('X-Trace-Id'), /^[a-zA-Z0-9._-]+$/);
});

test('protected endpoint rejects missing session', async () => {
  const response = await createApp().request('/api/dashboard/summary', {}, env);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).ok, false);
});

test('unknown API returns standard error contract', async () => {
  const { token } = await issueToken({ secret: env.AUTH_TOKEN_SECRET, duration: '8h', sid: 'integration-session' });
  const response = await createApp().request('/api/unknown', { headers: { 'X-Auth-Password': token } }, env);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, 'NOT_FOUND');
});
