/**
 * Store unit tests — reactive Proxy, pub-sub.
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Mock browser globals needed by state module
beforeEach(() => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  globalThis.window = { __appCtx: {} };
  globalThis.console = { log: () => {}, warn: () => {}, error: () => {} };
});

describe('Store — registerSlice', () => {
  it('creates a reactive slice', async () => {
    const { store } = await import('../../src/core/state/index.js');
    const slice = store.registerSlice('test', { count: 0, name: 'initial' });
    assert.equal(slice.count, 0);
    assert.equal(slice.name, 'initial');
  });

  it('triggers subscribers on change', async () => {
    const { store } = await import('../../src/core/state/index.js');

    // Re-register to get a clean slice
    store.registerSlice('test2', { value: 0 });

    let called = false;
    store.subscribe('test2', (state) => {
      called = true;
    });

    store.test2.value = 42;
    assert.equal(called, true);
  });

  it('does not trigger subscribers of other slices', async () => {
    const { store } = await import('../../src/core/state/index.js');

    store.registerSlice('alpha', { x: 0 });
    store.registerSlice('beta', { y: 0 });

    let alphaCalled = false;
    let betaCalled = false;
    store.subscribe('alpha', () => { alphaCalled = true; });
    store.subscribe('beta', () => { betaCalled = true; });

    store.alpha.x = 1;
    assert.equal(alphaCalled, true);
    assert.equal(betaCalled, false);
  });

  it('unsubscribe works', async () => {
    const { store } = await import('../../src/core/state/index.js');

    store.registerSlice('unsub', { val: 0 });

    let callCount = 0;
    const unsub = store.subscribe('unsub', () => { callCount++; });

    store.unsub.val = 1;
    assert.equal(callCount, 1);

    unsub();
    store.unsub.val = 2;
    assert.equal(callCount, 1); // Not incremented
  });
});