/**
 * Generate a PBKDF2 password hash for AUTH_PASSWORD_HASH env var.
 * Usage: node scripts/hash-password.mjs [password]
 * If password is not provided, reads from stdin or prompts interactively.
 */

import { randomBytes, pbkdf2Sync, timingSafeEqual } from 'node:crypto';
import { createInterface } from 'node:readline';

const ITERATIONS = 600_000;

function hashPassword(plaintext, salt = randomBytes(16)) {
  const hash = pbkdf2Sync(plaintext, salt, ITERATIONS, 32, 'sha256');
  return `pbkdf2$sha256$${ITERATIONS}$${salt.toString('base64')}$${hash.toString('base64')}`;
}

async function readPasswordFromStdin() {
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const password = await new Promise((resolve) => {
    rl.question('Enter password: ', (answer) => {
      rl.close();
      resolve(answer);
    });
  });
  return password;
}

const password = process.argv[2] || (await readPasswordFromStdin());
if (!password) {
  console.error('Password is required.');
  process.exit(1);
}

const hash = hashPassword(password);
console.log('');
console.log('Add this to your .env file:');
console.log(`AUTH_PASSWORD_HASH=${hash}`);
console.log('');
console.log('Note: PBKDF2 with 600,000 iterations, SHA-256, 32-byte output.');
