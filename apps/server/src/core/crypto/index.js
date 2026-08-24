/**
 * AES-256-GCM field-level encryption using Web Crypto API.
 *
 * Usage:
 *   const encrypted = await encryptField('my secret', key);
 *   const decrypted = await decryptField(encrypted, key);
 */

const ENCODER = new TextEncoder();
const DECODER = new TextDecoder();

/**
 * Encrypt a plaintext string.
 * @param {string} plaintext
 * @param {CryptoKey} key AES-GCM CryptoKey
 * @param {number} [keyVersion=1]
 * @returns {Promise<string>} JSON string { v, iv, ct }
 */
export async function encryptField(plaintext, key, keyVersion = 1) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = ENCODER.encode(plaintext);
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );
  return JSON.stringify({
    v: keyVersion,
    iv: btoa(String.fromCharCode(...iv)),
    ct: btoa(String.fromCharCode(...new Uint8Array(ciphertext))),
  });
}

/**
 * Decrypt an encrypted field produced by encryptField.
 * @param {string} encrypted JSON string { v, iv, ct }
 * @param {Map<number, CryptoKey>} keys Map of key version → CryptoKey
 * @returns {Promise<string>} Decrypted plaintext
 */
export async function decryptField(encrypted, keys) {
  const { v, iv, ct } = JSON.parse(encrypted);
  const key = keys.get(v);
  if (!key) throw new Error(`Unknown encryption key version: ${v}`);
  const ivBytes = Uint8Array.from(atob(iv), c => c.charCodeAt(0));
  const ctBytes = Uint8Array.from(atob(ct), c => c.charCodeAt(0));
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes },
    key,
    ctBytes
  );
  return DECODER.decode(plaintext);
}

/**
 * Import a raw base64-encoded AES-GCM key.
 * @param {string} base64Key 32-byte key encoded as base64
 * @returns {Promise<CryptoKey>}
 */
export async function importKey(base64Key) {
  const raw = Uint8Array.from(atob(base64Key), c => c.charCodeAt(0));
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

/**
 * Encrypt specific fields of a record object in-place.
 * @param {object} record
 * @param {string[]} fieldNames List of field names to encrypt
 * @param {CryptoKey} key
 * @param {number} [keyVersion=1]
 */
export async function encryptFields(record, fieldNames, key, keyVersion = 1) {
  for (const field of fieldNames) {
    if (record[field] != null) {
      record[field] = await encryptField(String(record[field]), key, keyVersion);
    }
  }
}

/**
 * Decrypt specific fields of a record object in-place.
 * @param {object} record
 * @param {string[]} fieldNames List of field names to decrypt
 * @param {Map<number, CryptoKey>} keys
 */
export async function decryptFields(record, fieldNames, keys) {
  for (const field of fieldNames) {
    if (record[field] != null) {
      try {
        record[field] = await decryptField(record[field], keys);
      } catch {
        // If it's not encrypted JSON, leave as-is (plaintext stored before encryption was required)
      }
    }
  }
}