import test from 'node:test';
import assert from 'node:assert/strict';
import { decryptField, encryptField } from '../../src/core/crypto/fields.js';

const env = { APP_ENCRYPTION_KEY: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', ENCRYPTION_KEY_VERSION: '1' };

test('encrypted fields round trip without exposing plaintext', async () => {
  const first = await encryptField('sensitive value', env);
  const second = await encryptField('sensitive value', env);
  assert.notEqual(first, second);
  assert.equal(await decryptField(first, env), 'sensitive value');
});
