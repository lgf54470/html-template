import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { randomBytes, pbkdf2 } from 'node:crypto';

const rl = createInterface({ input, output });
const password = await rl.question('Password: ');
rl.close();
const salt = randomBytes(16);
const iterations = 600_000;
const hash = await new Promise((resolve, reject) => pbkdf2(password, salt, iterations, 32, 'sha256', (error, result) => error ? reject(error) : resolve(result)));
console.log(`pbkdf2$sha256$${iterations}$${salt.toString('base64')}$${hash.toString('base64')}`);
