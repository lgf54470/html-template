import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signToken, verifyToken, parseSecret } from '../../src/core/auth/tokens.js';

const SECRET = parseSecret('bG9uZ2Vub3VnaHNlY3JldHZhbHVlZm9ydGVzdGluZzEyMzQ1Ng==');

test('sign and verify roundtrip', async () => {
  const { token, expiresAt } = await signToken({ sid: 's1', dur: '4h' }, SECRET, 3600_000);
  assert.equal(typeof token, 'string');
  assert.ok(expiresAt > Date.now());
  const payload = await verifyToken(token, SECRET);
  assert.equal(payload.sid, 's1');
  assert.equal(payload.dur, '4h');
  assert.equal(payload.exp, expiresAt);
});

test('tampered token rejected', async () => {
  const { token } = await signToken({ sid: 's1', dur: '4h' }, SECRET, 3600_000);
  const parts = token.split('.');
  const tamperedBody = parts[1].slice(0, -1) + (parts[1].endsWith('A') ? 'B' : 'A');
  const tampered = `${parts[0]}.${tamperedBody}.${parts[2]}`;
  assert.equal(await verifyToken(tampered, SECRET), null);
});

test('wrong secret rejected', async () => {
  const { token } = await signToken({ sid: 's1', dur: '4h' }, SECRET, 3600_000);
  const other = parseSecret('YW5vdGhlcnNlY3JldHZhbHVlZm9ydGVzdGluZzEyMzQ1Ng==');
  assert.equal(await verifyToken(token, other), null);
});

test('expired token rejected', async () => {
  const { token } = await signToken({ sid: 's1', dur: '4h' }, SECRET, -1000);
  assert.equal(await verifyToken(token, SECRET), null);
});

test('malformed token rejected', async () => {
  assert.equal(await verifyToken('garbage', SECRET), null);
  assert.equal(await verifyToken('a.b', SECRET), null);
  assert.equal(await verifyToken('', SECRET), null);
  assert.equal(await verifyToken(null, SECRET), null);
});
