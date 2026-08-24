import test from 'node:test';
import assert from 'node:assert/strict';
import { TtlCache } from '../../src/core/cache/ttl-cache.js';

test('ttl cache expires values', () => {
  let now = 0;
  const cache = new TtlCache({ ttlMs: 10, now: () => now });
  cache.set('key', 'value');
  assert.equal(cache.get('key'), 'value');
  now = 10;
  assert.equal(cache.get('key'), undefined);
});
