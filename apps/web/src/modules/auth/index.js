/**
 * Auth module entry point.
 */

import { loadModuleLocale } from '../../core/i18n/index.js';

let _view = null;

export async function mount(container, ctx) {
  await loadModuleLocale('auth');
  const { LoginView } = await import('./views/login/login-view.js');
  _view = document.createElement('login-view');
  _view.ctx = ctx;
  container.appendChild(_view);
}

export function unmount() {
  if (_view) {
    _view.remove();
    _view = null;
  }
}