import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPassword } from '../../src/core/auth/password.js';

test('verifyPassword rejects malformed hashes', async () => {
  assert.equal(await verifyPassword('password', 'invalid'), false);
});
