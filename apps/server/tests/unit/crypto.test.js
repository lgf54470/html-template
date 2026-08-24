/**
 * Crypto unit tests — AES-256-GCM encrypt/decrypt round-trip.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Generate valid 32-byte base64 keys programmatically (avoids padding edge cases)
function makeKey(v = 0x41) {
  const raw = new Uint8Array(32); raw.fill(v);
  return btoa(String.fromCharCode(...raw));
}

const KEY_A = makeKey(0x41);
const KEY_B = makeKey(0x42);

describe('Crypto — encrypt/decrypt round-trip', () => {
  it('encrypts and decrypts plaintext correctly', async () => {
    const { encryptField, decryptField, importKey } = await import('../../src/core/crypto/index.js');
    const key = await importKey(KEY_A);

    const plaintext = 'hello world 你好世界';
    const encrypted = await encryptField(plaintext, key, 1);

    const parsed = JSON.parse(encrypted);
    assert.ok(typeof parsed.v === 'number');
    assert.ok(typeof parsed.iv === 'string');
    assert.ok(typeof parsed.ct === 'string');
    assert.equal(parsed.v, 1);
    assert.ok(!encrypted.includes(plaintext));

    const keys = new Map([[1, key]]);
    const decrypted = await decryptField(encrypted, keys);
    assert.equal(decrypted, plaintext);
  });

  it('encryptFields encrypts specific fields in records', async () => {
    const { encryptFields, decryptFields, importKey } = await import('../../src/core/crypto/index.js');
    const key = await importKey(KEY_A);

    const record = { id: 1, title: 'My Note', content: 'Secret content', created_at: 123456 };
    await encryptFields(record, ['title', 'content'], key, 1);

    assert.ok(record.title.includes('"v"'));
    assert.ok(record.content.includes('"v"'));
    assert.notEqual(record.title, 'My Note');
    assert.notEqual(record.content, 'Secret content');
    assert.equal(record.id, 1);
    assert.equal(record.created_at, 123456);

    const keys = new Map([[1, key]]);
    await decryptFields(record, ['title', 'content'], keys);
    assert.equal(record.title, 'My Note');
    assert.equal(record.content, 'Secret content');
  });

  it('decryptFields handles non-encrypted fields gracefully', async () => {
    const { decryptFields, importKey } = await import('../../src/core/crypto/index.js');
    const key = await importKey(KEY_A);

    const record = { title: 'Plain Title', content: 'Plain Content' };
    const keys = new Map([[1, key]]);
    await decryptFields(record, ['title', 'content'], keys);

    assert.equal(record.title, 'Plain Title');
    assert.equal(record.content, 'Plain Content');
  });

  it('different keys cannot decrypt each other', async () => {
    const { encryptField, decryptField, importKey } = await import('../../src/core/crypto/index.js');
    const key1 = await importKey(KEY_A);
    const key2 = await importKey(KEY_B);

    const encrypted = await encryptField('secret', key1, 1);
    const keys = new Map([[1, key2]]);

    await assert.rejects(() => decryptField(encrypted, keys));
  });

  it('rejects unknown key version', async () => {
    const { encryptField, decryptField, importKey } = await import('../../src/core/crypto/index.js');
    const key = await importKey(KEY_A);
    const encrypted = await encryptField('secret', key, 1);

    const keys = new Map([[2, key]]);
    await assert.rejects(
      () => decryptField(encrypted, keys),
      /Unknown encryption key version/
    );
  });
});