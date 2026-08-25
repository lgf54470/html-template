/**
 * dashboard 模块入口（懒加载）。
 */
import { loadStylesheet } from '../../core/styles/index.js';
import { createDashboardApi } from './api.js';
import { registerDashboardState, DASHBOARD_SLICE } from './state.js';
import './views/dashboard-overview/dashboard-overview-view.js';

let activeView = null;

export async function mount(container, ctx) {
  await loadStylesheet(new URL('./styles.css', import.meta.url).href);
  const api = createDashboardApi(ctx.apiClient);
  registerDashboardState(ctx.store);

  const view = document.createElement('fb-dashboard-overview-view');
  view.api = api;
  view.store = ctx.store;
  view.slice = DASHBOARD_SLICE;
  view.t = ctx.i18n.t.bind(ctx.i18n);
  view.i18n = ctx.i18n;
  view.logger = ctx.logger;
  view.navigate = ctx.navigate;
  container.replaceChildren(view);
  activeView = view;
  return () => unmount();
}

export function unmount() {
  activeView = null;
}
