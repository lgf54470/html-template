/**
 * Vercel Edge Functions entry point.
 * Uses hono/vercel sub-path export (part of hono package itself, not a separate dependency).
 */

import { Hono } from 'hono';
import { handle } from 'hono/vercel';
import { createApp } from './app.js';

// Hono/vercel requires a pre-built app; we initialize at import time.
const app = new Hono();

// Lazily configure routes on first request
let configured = false;
app.use('*', async (c, next) => {
  if (!configured) {
    const fullApp = await createApp({ __platform: 'vercel' });
    // Copy routes from fullApp to our wrapper
    fullApp.routes.forEach(r => app.routes.push(r));
    configured = true;
  }
  await next();
});

export const config = { runtime: 'edge' };
export default handle(app);