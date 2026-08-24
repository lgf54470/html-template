import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/core/state/store.js';

test('store slice notifies subscribers', () => {
  const api = createStore();
  const state = api.registerSlice('notes', { loading: false });
  let received;
  api.subscribe('notes', (next) => { received = next.loading; });
  state.loading = true;
  assert.equal(received, true);
});
