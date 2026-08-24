import './shared/components/index.js';
import './layout/app-shell.js';
import './layout/sidebar.js';
import './layout/header.js';
import './layout/main-slot.js';
import { createEventBus } from './core/event-bus/event-bus.js';
import { createStore } from './core/state/store.js';
import { initTheme } from './core/theme/theme.js';
import { createRouter } from './core/router/router.js';
import { createApiClient, clearToken } from './core/api-client/api-client.js';
import { createI18n } from './core/i18n/i18n.js';
import { createLogger } from './core/logger/logger.js';
import { createLoginView } from './core/auth/login-view.js';
import { createToastHost } from './shared/components/composed/toast.js';
import { createDialogHost } from './shared/components/composed/dialog.js';
import { modules, routes } from './modules/index.js';

const logger = createLogger({ app: 'web', module: 'app' });

export async function createWebApp(root = document.body) {
  initTheme();
  const eventBus = createEventBus();
  const storeApi = createStore();
  const api = createApiClient({ eventBus, baseUrl: globalThis.__APP_CONFIG__?.apiBaseUrl ?? '' });
  const i18n = createI18n({ eventBus });
  await i18n.init();

  if (!api.getToken()) {
    const login = createLoginView({ context: { api, eventBus, i18n }, onLoggedIn: () => window.location.reload() });
    root.replaceChildren(login.element);
    return { login, eventBus, storeApi, api, i18n };
  }

  const shell = document.createElement('app-shell');
  root.replaceChildren(shell);
  const toast = createToastHost();
  const dialog = createDialogHost();
  root.append(toast.element, dialog.element);
  const context = {
    eventBus, storeApi, store: storeApi.store, api, i18n, modules, logger,
    toast: toast.show, confirm: dialog.showConfirmation,
  };
  const router = createRouter({ routes, outlet: shell.main, context, notFound: { load: () => import('./modules/dashboard/index.js') } });
  const sidebar = document.createElement('app-sidebar');
  sidebar.context = {
    modules: modules.map((module) => ({ ...module, label: i18n.t(module.labelKey) })),
    router, close: () => shell.closeSidebar(),
  };
  shell.sidebar.append(sidebar);
  sidebar.render();
  const header = document.createElement('app-header');
  header.context = {
    title: 'Freebuff Luna', status: i18n.t('common.ready'), logoutLabel: i18n.t('common.logout'),
    toggle: () => shell.sidebar.dataset.open === 'true' ? shell.closeSidebar() : shell.openSidebar(),
    onLogout: () => { clearToken(); logger.info('user logged out'); window.location.reload(); },
  };
  shell.header.append(header);
  header.render();
  eventBus.on('auth:session-expired', () => window.location.reload());
  router.start();
  return { shell, router, eventBus, storeApi, api, i18n };
}
