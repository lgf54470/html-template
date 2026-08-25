/**
 * core/event-bus 单元测试。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEventBus } from '../../src/core/event-bus/index.js';

test('on/emit 传递 payload 且按注册顺序调用', () => {
  const bus = createEventBus();
  const order = [];
  bus.on('notes:created', () => order.push('a'));
  bus.on('notes:created', () => order.push('b'));
  bus.emit('notes:created', { id: 1 });
  assert.deepEqual(order, ['a', 'b']);
});

test('off 取消订阅', () => {
  const bus = createEventBus();
  let calls = 0;
  const fn = () => { calls += 1; };
  bus.on('auth:logged-in', fn);
  bus.off('auth:logged-in', fn);
  bus.emit('auth:logged-in', {});
  assert.equal(calls, 0);
});

test('on 返回的取消函数可用', () => {
  const bus = createEventBus();
  let calls = 0;
  const off = bus.on('theme:changed', () => { calls += 1; });
  bus.emit('theme:changed', {});
  off();
  bus.emit('theme:changed', {});
  assert.equal(calls, 1);
});

test('once 只触发一次', () => {
  const bus = createEventBus();
  let calls = 0;
  bus.once('route:changed', () => { calls += 1; });
  bus.emit('route:changed', {});
  bus.emit('route:changed', {});
  assert.equal(calls, 1);
});

test('订阅者抛错不影响其他订阅者，且错误交给 onError', () => {
  const reported = [];
  const bus = createEventBus({ onError: (err) => reported.push(err.message) });
  let reached = false;
  bus.on('x', () => { throw new Error('boom'); });
  bus.on('x', () => { reached = true; });
  bus.emit('x', {});
  assert.equal(reached, true);
  assert.deepEqual(reported, ['boom']);
});

test('无订阅者 emit 不报错', () => {
  const bus = createEventBus();
  bus.emit('nothing:listening', {});
});
