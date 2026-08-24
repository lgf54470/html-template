/**
 * Cloudflare Workers entry point.
 * D1 binding passed through env parameter for auto-detection.
 */

import { createApp } from './app.js';

export default {
  async fetch(req, env, ctx) {
    const app = await createApp({ ...env, __platform: 'cloudflare' });
    return app.fetch(req, env, ctx);
  },
};