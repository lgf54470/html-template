/**
 * Main entry point — bootstraps the application.
 */

import './shared/components/register.js';
import './layout/app-shell.js';

import { initI18n, t, loadModuleLocale } from './core/i18n/index.js';
import { initTheme } from './core/theme/index.js';
import { createLogger } from './core/logger/index.js';
import { moduleRegistry } from './app.js';

const log = createLogger({ app: 'web', module: 'main' });

function isAuthenticated() {
  return !!(sessionStorage.getItem('session:token') || localStorage.getItem('session:token'));
}

async function mountLoginPage(ctx) {
  log.info('mounting standalone login page');
  await loadModuleLocale('auth');
  const mod = await import('./modules/auth/index.js');
  await mod.mount(document.body, ctx);
}

async function mountApp(ctx) {
  log.info('mounting app shell');
  const appShell = document.createElement('app-shell');
  document.body.appendChild(appShell);
  await appShell.init(moduleRegistry, ctx);
}

async function bootstrap() {
  const authed = isAuthenticated();
  const path = window.location.pathname;

  log.info('bootstrap', { authed, path });

  initTheme();
  await initI18n({ locale: localStorage.getItem('locale') || undefined });
  const ctx = { t };

  // Redirect logic
  if (!authed && path !== '/login') {
    log.info('redirecting to /login');
    window.location.replace('/login');
    return;
  }
  if (authed && path === '/login') {
    log.info('redirecting to /dashboard');
    window.location.replace('/dashboard');
    return;
  }

  // Mount appropriate UI
  if (path === '/login') {
    await mountLoginPage(ctx);
  } else {
    await mountApp(ctx);
  }

  log.info('bootstrap complete');
}

document.addEventListener('DOMContentLoaded', bootstrap);