/**
 * settings 模块入口（懒加载）。
 */
import { loadStylesheet } from '../../core/styles/index.js';
import { createSettingsApi } from './api.js';
import { registerSettingsState, SETTINGS_SLICE } from './state.js';
import './views/settings-view/settings-view.js';

let activeView = null;

export async function mount(container, ctx) {
  await Promise.all([
    loadStylesheet(new URL('./styles.css', import.meta.url).href),
    ctx.i18n.loadModule('settings'),
  ]);
  const api = createSettingsApi(ctx.apiClient);
  registerSettingsState(ctx.store);

  const view = document.createElement('fb-settings-view');
  view.api = api;
  view.store = ctx.store;
  view.slice = SETTINGS_SLICE;
  view.t = ctx.i18n.t.bind(ctx.i18n);
  view.i18n = ctx.i18n;
  view.theme = ctx.theme;
  view.apiClient = ctx.apiClient;
  view.ctx = ctx;
  view.logger = ctx.logger;
  container.replaceChildren(view);
  activeView = view;
  return () => unmount();
}

export function unmount() {
  activeView = null;
}
