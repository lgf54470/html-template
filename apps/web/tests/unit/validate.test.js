/**
 * shared/utils/validate 单元测试。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isNonEmpty, isEmail, minLength, maxLength, validate } from '../../src/shared/utils/validate.js';

test('isNonEmpty', () => {
  assert.equal(isNonEmpty('  x '), true);
  assert.equal(isNonEmpty('   '), false);
  assert.equal(isNonEmpty(''), false);
  assert.equal(isNonEmpty(42), false);
});

test('isEmail', () => {
  assert.equal(isEmail('a@b.com'), true);
  assert.equal(isEmail('a@b'), false);
  assert.equal(isEmail('a b@c.com'), false);
  assert.equal(isEmail(''), false);
});

test('minLength / maxLength', () => {
  assert.equal(minLength('abcd', 4), true);
  assert.equal(minLength('abc', 4), false);
  assert.equal(maxLength('abc', 4), true);
  assert.equal(maxLength('abcde', 4), false);
});

test('validate 收集所有失败规则消息', () => {
  const rules = [
    (v) => (isNonEmpty(v) ? null : 'required'),
    (v) => (maxLength(v, 3) ? null : 'too long'),
  ];
  assert.deepEqual(validate(rules, 'ab'), []);
  assert.deepEqual(validate(rules, ''), ['required']);
  assert.deepEqual(validate(rules, 'abcdef'), ['too long']);
  assert.deepEqual(validate(rules, ''), ['required']);
});
