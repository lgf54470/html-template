/**
 * shared/utils/format 单元测试。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { truncate, formatBytes, excerpt, capitalize, isUuid } from '../../src/shared/utils/format.js';

test('truncate 短串原样返回', () => {
  assert.equal(truncate('hello', 10), 'hello');
});

test('truncate 超长追加省略号', () => {
  assert.equal(truncate('hello world', 5), 'hello…');
});

test('truncate 码点安全（不截断代理对）', () => {
  const emoji = '🎉'.repeat(3);
  assert.equal(truncate(emoji, 2), '🎉🎉…');
});

test('truncate 非字符串返回空串', () => {
  assert.equal(truncate(null), '');
});

test('formatBytes 单位换算', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1023), '1023 B');
  assert.equal(formatBytes(1024), '1.0 KB');
  assert.equal(formatBytes(5 * 1024 * 1024), '5.0 MB');
  assert.equal(formatBytes(NaN), '0 B');
});

test('excerpt 压缩空白', () => {
  assert.equal(excerpt('  a\n\n  b  '), 'a b');
});

test('capitalize 首字母大写', () => {
  assert.equal(capitalize('hello'), 'Hello');
  assert.equal(capitalize(''), '');
});

test('isUuid 校验', () => {
  assert.equal(isUuid('123e4567-e89b-12d3-a456-426614174000'), true);
  assert.equal(isUuid('nope'), false);
});
