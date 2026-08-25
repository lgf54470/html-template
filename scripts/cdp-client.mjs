#!/usr/bin/env node
/**
 * scripts/cdp-client.mjs —— 自研极简 Chrome DevTools Protocol 驱动（ADR-0001 § 三个零依赖替代方案）。
 *
 * 用原生 WebSocket 直连本机 Chrome/Chromium 的 CDP 端口，
 * 只实现 E2E 需要的子集：导航、求值、等待。这是唯一允许被团队替换为 Playwright 的可插拔层。
 *
 * 依赖系统级 Chrome 可执行文件（CHROME_PATH 环境变量或常见安装路径），非 npm 包。
 */

import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** 常见 Chrome 可执行文件路径。 */
export function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/opt/google/chrome/chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  return candidates.find((c) => {
    try {
      return statSync(c).isFile();
    } catch {
      return false;
    }
  }) ?? null;
}

let seq = 0;

export class CdpClient {
  /**
   * 启动 Chrome 并连接。
   * @param {{ port?: number; chromePath?: string }} [opts]
   */
  static async launch({ port = 9222, chromePath } = {}) {
    const executable = chromePath ?? findChrome();
    if (!executable) throw new Error('未找到 Chrome/Chromium，请设置 CHROME_PATH 或安装 Chrome');
    const profileDir = mkdtempSync(path.join(tmpdir(), 'fb-e2e-'));
    const child = spawn(executable, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      'about:blank',
    ], { stdio: 'ignore' });

    // 等待调试端口就绪，并取第一个页面目标（Page.enable 需要页面级 WebSocket）
    let wsUrl;
    for (let i = 0; i < 50; i += 1) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`);
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {
        /* retry */
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    if (!wsUrl) {
      child.kill();
      rmSync(profileDir, { recursive: true, force: true });
      throw new Error('Chrome 调试端口未就绪（未找到页面目标）');
    }

    const client = new CdpClient(wsUrl, child, profileDir);
    await client.open();
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    return client;
  }

  constructor(wsUrl, child, profileDir) {
    this.wsUrl = wsUrl;
    this.child = child;
    this.profileDir = profileDir;
    this.ws = null;
    this.pending = new Map();
  }

  open() {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      ws.onopen = () => resolve();
      ws.onerror = (e) => reject(new Error(`CDP WebSocket 连接失败: ${e.message ?? ''}`));
      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(`CDP 错误: ${msg.error.message}`));
          else res(msg.result);
          return;
        }
        if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Runtime.exceptionThrown') {
          this._consoleFns?.forEach((fn) => {
            try {
              fn(msg);
            } catch {
              /* ignore */
            }
          });
        }
      };
      this.ws = ws;
    });
  }

  send(method, params = {}) {
    const id = ++seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  /** 导航并等待页面加载完成。 */
  async navigate(url) {
    await this.send('Page.navigate', { url });
    await this.waitFor(() => this.evaluate('document.readyState').then((s) => s === 'complete'), 15_000);
  }

  /** 在页面上下文执行 JS，awaitPromise 并返回可序列化结果。 */
  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      const desc = result.exceptionDetails.exception?.description ?? result.exceptionDetails.text ?? 'unknown';
      throw new Error(`页面求值异常: ${desc}`);
    }
    return result.result?.value;
  }

  /** 订阅页面 console 消息（含异常）。返回取消订阅函数。 */
  onConsole(fn) {
    this._consoleFns ??= new Set();
    this._consoleFns.add(fn);
    return () => this._consoleFns?.delete(fn);
  }

  /** 轮询等待条件成立。 */
  async waitFor(predicate, timeoutMs = 10_000, intervalMs = 100) {
    const start = Date.now();
    let lastError;
    while (Date.now() - start < timeoutMs) {
      try {
        if (await predicate()) return true;
      } catch (e) {
        lastError = e;
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    throw new Error(lastError ? `waitFor 超时: ${lastError.message}` : 'waitFor 超时');
  }

  async close() {
    try {
      this.ws?.close();
    } catch {
      /* ignore */
    }
    try {
      this.child?.kill();
    } catch {
      /* ignore */
    }
    if (this.profileDir) rmSync(this.profileDir, { recursive: true, force: true });
  }
}
