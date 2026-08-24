import test from 'node:test';
import assert from 'node:assert/strict';
import { issueToken, verifyToken } from '../../src/core/auth/token.js';

const secret = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

test('issueToken creates a verifiable fixed-duration session', async () => {
  const result = await issueToken({ secret, duration: '8h', now: 1000, sid: 'session-1' });
  const payload = await verifyToken(result.token, { secret, now: 1001 });
  assert.equal(payload.sid, 'session-1');
  assert.equal(payload.exp, 1000 + 8 * 60 * 60);
});

test('verifyToken rejects expired and tampered tokens', async () => {
  const result = await issueToken({ secret, duration: '4h', now: 1000, sid: 'session-2' });
  assert.equal(await verifyToken(result.token, { secret, now: 1000 + 4 * 60 * 60 }), null);
  assert.equal(await verifyToken(`${result.token}x`, { secret, now: 1001 }), null);
});
