import { createWebApp } from './app.js';

try {
  await createWebApp();
} catch (error) {
  const message = document.createElement('main');
  message.className = 'startup-error';
  message.textContent = `Application failed to start: ${error?.message ?? String(error)}`;
  document.body.replaceChildren(message);
  globalThis.console?.error?.('Application failed to start', error);
}
