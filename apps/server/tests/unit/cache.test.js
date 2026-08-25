import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TtlCache, prefixedCache } from '../../src/core/cache/index.js';

function fakeNow(initial) {
  let now = initial;
  return { now: () => now, advance: (ms) => { now += ms; } };
}

test('get/set/delete basics', () => {
  const cache = new TtlCache({ ttlMs: 1000, now: Date.now });
  cache.set('a', 1);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.has('a'), true);
  cache.delete('a');
  assert.equal(cache.get('a'), undefined);
});

test('expires after ttl', () => {
  const clock = fakeNow(1000);
  const cache = new TtlCache({ ttlMs: 60_000, now: clock.now });
  cache.set('a', 'v');
  clock.advance(59_999);
  assert.equal(cache.get('a'), 'v');
  clock.advance(2);
  assert.equal(cache.get('a'), undefined);
  assert.equal(cache.has('a'), false);
});

test('per-entry ttl override', () => {
  const clock = fakeNow(1000);
  const cache = new TtlCache({ ttlMs: 60_000, now: clock.now });
  cache.set('a', 'v', 100);
  clock.advance(101);
  assert.equal(cache.get('a'), undefined);
});

test('fifo eviction at maxSize', () => {
  const cache = new TtlCache({ ttlMs: 60_000, maxSize: 3, now: Date.now });
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  cache.set('d', 4);
  assert.equal(cache.get('a'), undefined);
  assert.equal(cache.get('b'), 2);
  assert.equal(cache.size, 3);
});

test('sweep removes expired entries', () => {
  const clock = fakeNow(0);
  const cache = new TtlCache({ ttlMs: 100, now: clock.now });
  cache.set('a', 1);
  cache.set('b', 2);
  clock.advance(101);
  assert.equal(cache.sweep(), 2);
  assert.equal(cache.size, 0);
});

test('prefixedCache isolates namespaces', () => {
  const inner = new TtlCache({ ttlMs: 1000, now: Date.now });
  const settings = prefixedCache(inner, 'settings');
  const auth = prefixedCache(inner, 'auth');
  settings.set('display', { theme: 'dark' });
  assert.equal(auth.get('display'), undefined);
  assert.deepEqual(settings.get('display'), { theme: 'dark' });
});
