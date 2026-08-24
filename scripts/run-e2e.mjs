import { findBrowser, CdpClient } from './cdp-client.mjs';

const url = process.env.E2E_URL ?? 'http://127.0.0.1:5174';
if (!await isReachable(url)) {
  process.stdout.write('E2E skipped: the configured web server is not running.\n');
  process.exit(0);
}
const browser = await findBrowser();
if (!browser) {
  process.stdout.write('E2E skipped: Chrome or Chromium executable was not found.\n');
  process.exit(0);
}
const client = new CdpClient({ executable: browser, url });
try {
  await client.start();
  const title = await client.evaluate('document.title');
  if (title !== 'Freebuff Luna') throw new Error(`Unexpected page title: ${title}`);
  process.stdout.write('E2E smoke test passed.\n');
} finally {
  await client.stop();
}

async function isReachable(address) {
  try { return (await fetch(address)).ok; } catch { return false; }
}
