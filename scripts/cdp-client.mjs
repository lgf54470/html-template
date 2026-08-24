import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function findBrowser() {
  for (const candidate of ['google-chrome', 'chromium', 'chromium-browser', 'chrome']) {
    const available = await new Promise((resolve) => {
      const process = spawn(candidate, ['--version'], { stdio: 'ignore' });
      process.once('error', () => resolve(false));
      process.once('close', (code) => resolve(code === 0));
    });
    if (available) return candidate;
  }
  return null;
}

export class CdpClient {
  constructor({ executable, url }) {
    this.executable = executable;
    this.url = url;
    this.browser = null;
    this.socket = null;
    this.nextId = 0;
    this.pending = new Map();
    this.events = [];
    this.profile = null;
  }

  async start() {
    const port = await freePort();
    this.profile = await mkdtemp(join(tmpdir(), 'vanilla-js-e2e-'));
    this.browser = spawn(this.executable, [
      '--headless=new', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${port}`,
      `--user-data-dir=${this.profile}`, 'about:blank',
    ], { stdio: 'ignore' });
    const endpoint = await waitForEndpoint(port);
    const pages = await (await fetch(`${endpoint}/json/list`)).json();
    const page = pages.find((item) => item.type === 'page');
    if (!page) throw new Error('No CDP page was created');
    this.socket = new WebSocket(page.webSocketDebuggerUrl);
    this.socket.addEventListener('message', (event) => this.receive(JSON.parse(event.data)));
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true });
      this.socket.addEventListener('error', reject, { once: true });
    });
    await this.command('Page.enable');
    await this.command('Runtime.enable');
    await this.command('Network.enable');
    await this.command('Log.enable');
    await this.command('Page.navigate', { url: this.url });
    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  command(method, params = {}) {
    const id = ++this.nextId;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }

  async evaluate(expression) {
    const result = await this.command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    return result.result?.value;
  }

  receive(message) {
    if (!message.id) {
      this.events.push(message);
      return;
    }
    if (!this.pending.has(message.id)) return;
    const pending = this.pending.get(message.id);
    this.pending.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  }

  async stop() {
    this.socket?.close();
    const browser = this.browser;
    if (browser && browser.exitCode === null) {
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 500);
        browser.once('close', () => { clearTimeout(timer); resolve(); });
        browser.kill();
      });
      if (browser.exitCode === null) browser.kill('SIGKILL');
    }
    if (this.profile) await rm(this.profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
  });
}

async function waitForEndpoint(port) {
  const endpoint = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try { if ((await fetch(`${endpoint}/json/version`)).ok) return endpoint; } catch { /* browser is still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('Timed out waiting for the CDP endpoint');
}
