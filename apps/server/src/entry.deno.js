import { app } from './app.js';

Deno.serve((request) => app.fetch(request, { __platform: 'deno' }));
