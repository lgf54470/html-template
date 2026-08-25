import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BruteForceGuard } from '../../src/core/auth/brute-force.js';

function makeGuard(nowRef) {
  return new BruteForceGuard({ maxFailures: 5, baseDelayMs: 1000, maxLockMs: 60_000, now: () => nowRef.now });
}

test('no lock before reaching maxFailures', () => {
  const nowRef = { now: 0 };
  const guard = makeGuard(nowRef);
  for (let i = 1; i <= 4; i += 1) {
    assert.equal(guard.registerFailure('1.2.3.4'), 0);
    assert.equal(guard.isLocked('1.2.3.4'), false);
  }
});

test('locks with exponential backoff after maxFailures', () => {
  const nowRef = { now: 0 };
  const guard = makeGuard(nowRef);
  for (let i = 1; i <= 5; i += 1) guard.registerFailure('ip');
  // 第 5 次失败：锁定 baseDelayMs * 2^0 = 1s
  assert.equal(guard.isLocked('ip'), true);
  assert.equal(guard.lockRemainingMs('ip') > 0, true);
  // 第 6 次失败：退避翻倍 2s
  const lockUntil = guard.registerFailure('ip');
  assert.equal(lockUntil, 2000);
});

test('lock expires after backoff window', () => {
  const nowRef = { now: 0 };
  const guard = makeGuard(nowRef);
  for (let i = 1; i <= 5; i += 1) guard.registerFailure('ip');
  assert.equal(guard.isLocked('ip'), true);
  nowRef.now = 1001;
  assert.equal(guard.isLocked('ip'), false);
  assert.equal(guard.lockRemainingMs('ip'), 0);
});

test('lock capped at maxLockMs', () => {
  const nowRef = { now: 0 };
  const guard = makeGuard(nowRef);
  // 连续失败很多次，退避应封顶
  for (let i = 1; i <= 30; i += 1) guard.registerFailure('ip');
  assert.ok(guard.lockRemainingMs('ip') <= 60_000);
});

test('reset clears failures', () => {
  const nowRef = { now: 0 };
  const guard = makeGuard(nowRef);
  for (let i = 1; i <= 4; i += 1) guard.registerFailure('ip');
  guard.reset('ip');
  assert.equal(guard.isLocked('ip'), false);
  for (let i = 1; i <= 4; i += 1) assert.equal(guard.registerFailure('ip'), 0);
});

test('ips are isolated', () => {
  const nowRef = { now: 0 };
  const guard = makeGuard(nowRef);
  for (let i = 1; i <= 5; i += 1) guard.registerFailure('a');
  assert.equal(guard.isLocked('a'), true);
  assert.equal(guard.isLocked('b'), false);
});
