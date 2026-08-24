/**
 * Deno Deploy entry point.
 * Deno natively supports the Fetch API Request/Response.
 */

import { createApp } from './app.js';

const app = await createApp({ __platform: 'deno' });

Deno.serve((req) => app.fetch(req));