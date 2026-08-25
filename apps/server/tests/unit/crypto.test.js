import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encryptField, decryptField, encryptFields, decryptFields, bytesToBase64, base64ToBytes } from '../../src/core/crypto/index.js';

const KEY = 'MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=';
const OLD_KEY = 'YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXoxMjM0NTY=';

test('encrypt/decrypt roundtrip preserves plaintext', async () => {
  const payload = await encryptField('你好，世界 secret', { encryptionKey: KEY, keyVersion: 1 });
  const plain = await decryptField(payload, { encryptionKey: KEY, keyVersion: 1 });
  assert.equal(plain, '你好，世界 secret');
});

test('ciphertext differs across encryptions (random IV)', async () => {
  const a = await encryptField('same', { encryptionKey: KEY, keyVersion: 1 });
  const b = await encryptField('same', { encryptionKey: KEY, keyVersion: 1 });
  assert.notEqual(a, b);
});

test('wrong key fails to decrypt', async () => {
  const payload = await encryptField('secret', { encryptionKey: KEY, keyVersion: 1 });
  await assert.rejects(decryptField(payload, { encryptionKey: OLD_KEY, keyVersion: 1 }));
});

test('tampered ciphertext fails to decrypt', async () => {
  const payload = await encryptField('secret', { encryptionKey: KEY, keyVersion: 1 });
  const parsed = JSON.parse(payload);
  parsed.ct = parsed.ct.slice(0, -2) + 'AA';
  await assert.rejects(decryptField(JSON.stringify(parsed), { encryptionKey: KEY, keyVersion: 1 }));
});

test('key version rotation: old payload decrypts with old key', async () => {
  // 旧版本（v=1）用旧密钥加密的数据；当前主密钥已轮换为 v=2
  const payload = await encryptField('legacy data', { encryptionKey: OLD_KEY, keyVersion: 1 });
  // 当前版本 2：新密钥解不开旧数据
  await assert.rejects(decryptField(payload, { encryptionKey: KEY, keyVersion: 2 }));
  // 提供上一版密钥可平滑解开旧数据
  const plain = await decryptField(payload, { encryptionKey: KEY, keyVersion: 2, oldKey: OLD_KEY });
  assert.equal(plain, 'legacy data');
});

test('encryptFields/decryptFields batch transforms', async () => {
  const record = { id: 'n1', email: 'a@b.c', name: '张三', note: 'plain' };
  const encrypted = await encryptFields(record, ['email', 'name'], { encryptionKey: KEY, keyVersion: 1 });
  assert.notEqual(encrypted.email, 'a@b.c');
  assert.equal(encrypted.note, 'plain');
  assert.equal(encrypted.id, 'n1');
  const decrypted = await decryptFields(encrypted, ['email', 'name'], { encryptionKey: KEY, keyVersion: 1 });
  assert.deepEqual(decrypted, record);
});

test('base64 helpers roundtrip', () => {
  const bytes = new Uint8Array([0, 1, 2, 250, 251, 252, 253, 254, 255]);
  assert.deepEqual(base64ToBytes(bytesToBase64(bytes)), bytes);
});

test('invalid key length throws', async () => {
  await assert.rejects(encryptField('x', { encryptionKey: 'c2hvcnQ=', keyVersion: 1 }), /32 bytes/);
});

test('invalid payload shape throws', async () => {
  await assert.rejects(decryptField('not-json', { encryptionKey: KEY, keyVersion: 1 }));
});
