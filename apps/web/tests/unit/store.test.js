/**
 * core/state 单元测试。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../src/core/state/index.js';

test('registerSlice 返回切片代理并可读写', () => {
  const store = createStore();
  const slice = store.registerSlice('notes', { items: [], loading: false });
  slice.loading = true;
  assert.equal(store.getSlice('notes').loading, true);
});

test('setSlice 浅合并并触发订阅', () => {
  const store = createStore();
  store.registerSlice('notes', { items: [], loading: false });
  let calls = 0;
  store.subscribe('notes', () => { calls += 1; });
  store.setSlice('notes', { items: [1, 2] });
  assert.equal(calls, 1);
  assert.deepEqual(store.getSlice('notes').items, [1, 2]);
});

test('setSlice 只广播一次（即使多个键变化）', () => {
  const store = createStore();
  store.registerSlice('chat', { a: 1, b: 2 });
  let calls = 0;
  store.subscribe('chat', () => { calls += 1; });
  store.setSlice('chat', { a: 9, b: 8 });
  assert.equal(calls, 1);
});

test('subscribe 返回取消函数', () => {
  const store = createStore();
  store.registerSlice('notes', { v: 0 });
  let calls = 0;
  const off = store.subscribe('notes', () => { calls += 1; });
  store.setSlice('notes', { v: 1 });
  off();
  store.setSlice('notes', { v: 2 });
  assert.equal(calls, 1);
});

test('未注册切片 getSlice/setSlice 抛错', () => {
  const store = createStore();
  assert.throws(() => store.getSlice('ghost'));
  assert.throws(() => store.setSlice('ghost', {}));
});

test('重复注册返回既有切片（幂等）', () => {
  const store = createStore();
  const a = store.registerSlice('settings', { x: 1 });
  const b = store.registerSlice('settings', { x: 999 });
  assert.equal(a, b);
  assert.equal(a.x, 1);
});

test('reset 清空切片键并广播', () => {
  const store = createStore();
  store.registerSlice('notes', { items: [1], loading: false });
  let calls = 0;
  store.subscribe('notes', () => { calls += 1; });
  store.reset('notes');
  assert.equal(calls, 1);
  assert.deepEqual(store.getSlice('notes').items, undefined);
});

test('代理访问 store.<name> 返回切片，未注册返回 undefined', () => {
  const store = createStore();
  store.registerSlice('notes', { n: 3 });
  assert.equal(store.proxy.notes.n, 3);
  assert.equal(store.proxy.ghost, undefined);
});
