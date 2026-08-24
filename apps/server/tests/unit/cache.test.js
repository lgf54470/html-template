/**
 * Cache unit tests — TTL expiration, write-through.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Cache — TTL store', () => {
  it('stores and retrieves values within TTL', async () => {
    const { Cache } = await import('../../src/core/cache/index.js');
    const cache = new Cache(60_000);
    cache.set('foo', 42);
    assert.equal(cache.get('foo'), 42);
  });

  it('returns undefined for missing keys', async () => {
    const { Cache } = await import('../../src/core/cache/index.js');
    const cache = new Cache(60_000);
    assert.equal(cache.get('nonexistent'), undefined);
  });

  it('expires entries after TTL', async () => {
    const { Cache } = await import('../../src/core/cache/index.js');
    const cache = new Cache(50); // 50ms TTL
    cache.set('fast', 'value');
    assert.equal(cache.get('fast'), 'value');

    // Wait past TTL
    await new Promise(r => setTimeout(r, 60));
    assert.equal(cache.get('fast'), undefined);
  });

  it('custom TTL per entry', async () => {
    const { Cache } = await import('../../src/core/cache/index.js');
    const cache = new Cache(60_000); // default 60s
    cache.set('short', 'val', 30); // 30ms override
    assert.equal(cache.get('short'), 'val');

    await new Promise(r => setTimeout(r, 40));
    assert.equal(cache.get('short'), undefined);
  });

  it('delete removes entries', async () => {
    const { Cache } = await import('../../src/core/cache/index.js');
    const cache = new Cache(60_000);
    cache.set('del', 1);
    cache.delete('del');
    assert.equal(cache.get('del'), undefined);
  });

  it('clear removes all entries', async () => {
    const { Cache } = await import('../../src/core/cache/index.js');
    const cache = new Cache(60_000);
    cache.set('a', 1);
    cache.set('b', 2);
    cache.clear();
    assert.equal(cache.get('a'), undefined);
    assert.equal(cache.get('b'), undefined);
  });
});