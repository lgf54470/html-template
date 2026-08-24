import test from 'node:test';
import assert from 'node:assert/strict';
import { LoginRateLimiter } from '../../src/core/auth/rate-limiter.js';

test('rate limiter locks after repeated failures and clears on success', () => {
  let now = 0;
  const limiter = new LoginRateLimiter({ maxAttempts: 2, baseLockMs: 100, now: () => now });
  limiter.fail('ip');
  limiter.fail('ip');
  limiter.fail('ip');
  assert.equal(limiter.check('ip').allowed, false);
  now = 100;
  assert.equal(limiter.check('ip').allowed, true);
  limiter.success('ip');
  assert.equal(limiter.check('ip').allowed, true);
});
