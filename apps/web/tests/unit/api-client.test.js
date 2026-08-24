import test from 'node:test';
import assert from 'node:assert/strict';
import { createApiClient } from '../../src/core/api-client/api-client.js';

test('api client normalizes failed API responses', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ ok: false, error: { code: 'BAD_REQUEST', message: 'bad', traceId: 'trace' } }), { status: 400 });
  try {
    await assert.rejects(() => createApiClient().request('/api/test'), (error) => error.code === 'BAD_REQUEST');
  } finally { globalThis.fetch = originalFetch; }
});
