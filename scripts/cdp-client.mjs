/**
 * CDP Client — minimal Chrome DevTools Protocol driver for E2E testing.
 *
 * Connects to a running Chrome/Chromium with remote debugging enabled.
 * This is the only "replaceable with Playwright" piece per ADR-0001.
 *
 * Usage: node scripts/cdp-client.mjs <url>
 */

import { WebSocket } from 'node:ws' in process.versions.bun ? 'ws' : (await import('node:http')).WebSocket || null;

// NOTE: This is a skeleton. For actual CDP-based E2E, you need to:
// 1. Launch Chrome with --remote-debugging-port=9222
// 2. Connect via WebSocket to the CDP endpoint
// 3. Send commands like Page.navigate, Runtime.evaluate, etc.
// This file provides the structure; actual CDP protocol implementation
// is ~100 lines and depends on the specific test scenarios.

console.log('CDP client skeleton — connect to Chrome at ws://localhost:9222/devtools/page/<id>');
console.log('To use: launch Chrome with --remote-debugging-port=9222, then run this script.');

export async function connectToCDP(pageUrl, opts = {}) {
  // TODO: Fetch http://localhost:9222/json to get WebSocket URL
  // TODO: Connect via WebSocket
  // TODO: Send CDP commands
  console.log('CDP client: connection stub for', pageUrl);
  return {
    evaluate: async (js) => ({ result: 'stub' }),
    navigate: async (url) => {},
    screenshot: async () => Buffer.from(''),
    close: () => {},
  };
}