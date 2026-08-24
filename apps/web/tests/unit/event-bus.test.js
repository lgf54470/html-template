/**
 * Event Bus unit tests — publish/subscribe.
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

beforeEach(() => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  globalThis.window = {};
  globalThis.console = { log: () => {}, warn: () => {}, error: () => {} };
});

describe('Event Bus — on/emit', () => {
  it('delivers events to subscribers', async () => {
    const { on, emit } = await import('../../src/core/event-bus/index.js');

    let received = null;
    on('test:event', (payload) => { received = payload; });
    emit('test:event', { id: 42 });

    assert.deepEqual(received, { id: 42 });
  });

  it('delivers to multiple subscribers', async () => {
    const { on, emit, clearEvent } = await import('../../src/core/event-bus/index.js');

    let a = 0, b = 0;
    on('multi', () => { a++; });
    on('multi', () => { b++; });
    emit('multi', {});
    emit('multi', {});

    assert.equal(a, 2);
    assert.equal(b, 2);
    clearEvent('multi');
  });

  it('unsubscribe stops delivery', async () => {
    const { on, emit, clearEvent } = await import('../../src/core/event-bus/index.js');

    let count = 0;
    const unsub = on('once', () => { count++; });
    emit('once', {});
    assert.equal(count, 1);

    unsub();
    emit('once', {});
    assert.equal(count, 1); // Still 1 — not delivered
    clearEvent('once');
  });

  it('no subscribers yields no error', async () => {
    const { emit } = await import('../../src/core/event-bus/index.js');
    // Should not throw
    emit('never:registered', {});
  });

  it('clearEvent removes all listeners', async () => {
    const { on, emit, clearEvent } = await import('../../src/core/event-bus/index.js');

    let called = false;
    on('cleared', () => { called = true; });
    clearEvent('cleared');
    emit('cleared', {});
    assert.equal(called, false);
  });
});