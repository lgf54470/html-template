/**
 * shared/utils/debounce 单元测试（mock 定时器）。
 */
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { debounce, throttle } from '../../src/shared/utils/debounce.js';

test('debounce 只执行最后一次调用', () => {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try {
    let calls = 0;
    const fn = debounce(() => { calls += 1; }, 50);
    fn();
    fn();
    fn();
    mock.timers.tick(49);
    assert.equal(calls, 0);
    mock.timers.tick(1);
    assert.equal(calls, 1);
  } finally {
    mock.timers.reset();
  }
});

test('debounce.cancel 取消未执行的调用', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    let calls = 0;
    const fn = debounce(() => { calls += 1; }, 50);
    fn();
    fn.cancel();
    mock.timers.tick(100);
    assert.equal(calls, 0);
  } finally {
    mock.timers.reset();
  }
});

test('throttle 在间隔内最多执行一次', () => {
  // 只 mock setTimeout；Date.now() 用真实时钟，保证首次调用立即执行
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    let calls = 0;
    const fn = throttle(() => { calls += 1; }, 100);
    fn();
    fn();
    fn();
    assert.equal(calls, 1);
    mock.timers.tick(100);
    assert.equal(calls, 2);
  } finally {
    mock.timers.reset();
  }
});
