import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, constantTimeEqual } from '../../src/core/auth/password.js';

test('hash format is pbkdf2$sha256$iterations$salt$hash', async () => {
  const hash = await hashPassword('correct horse battery staple', { iterations: 1000 });
  const parts = hash.split('$');
  assert.equal(parts.length, 5);
  assert.equal(parts[0], 'pbkdf2');
  assert.equal(parts[1], 'sha256');
  assert.equal(parts[2], '1000');
  assert.ok(parts[3].length > 0);
  assert.ok(parts[4].length > 0);
});

test('verify roundtrip and rejection', async () => {
  const hash = await hashPassword('s3cret', { iterations: 1000 });
  assert.equal(await verifyPassword('s3cret', hash), true);
  assert.equal(await verifyPassword('wrong', hash), false);
});

test('same password hashes differently (random salt)', async () => {
  const a = await hashPassword('same', { iterations: 1000 });
  const b = await hashPassword('same', { iterations: 1000 });
  assert.notEqual(a, b);
  assert.equal(await verifyPassword('same', a), true);
  assert.equal(await verifyPassword('same', b), true);
});

test('malformed stored hash rejected safely', async () => {
  assert.equal(await verifyPassword('x', ''), false);
  assert.equal(await verifyPassword('x', null), false);
  assert.equal(await verifyPassword('x', 'not-a-hash'), false);
  assert.equal(await verifyPassword('x', 'pbkdf2$sha256$abc$salt$hash'), false);
  assert.equal(await verifyPassword('x', 'pbkdf2$sha256$1000$!!invalid-b64!!$!!invalid-b64!!'), false);
});

test('constantTimeEqual compares bytes exactly', () => {
  assert.equal(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 3])), true);
  assert.equal(constantTimeEqual(new Uint8Array([1, 2, 3]), new Uint8Array([1, 2, 4])), false);
  assert.equal(constantTimeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2, 3])), false);
  assert.equal(constantTimeEqual('abc', 'abc'), true);
  assert.equal(constantTimeEqual('abc', 'abd'), false);
});
