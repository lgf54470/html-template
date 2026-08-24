import { app } from './app.js';

export default {
  fetch(request, env, context) {
    return app.fetch(request, { ...env, __platform: 'cloudflare' }, context);
  },
};
