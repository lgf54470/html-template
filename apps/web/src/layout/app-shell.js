/**
 * AppShell — root layout orchestrator.
 *
 * CSS Grid layout:
 *   grid-template-areas: "sidebar header" "sidebar main"
 *   Only .app-shell__main receives scroll overflow.
 */

import { BaseComponent } from '../core/component/index.js';
import { registerModuleRoutes, handleRouteChange, initRouter } from '../core/router/index.js';
import { on } from '../core/event-bus/index.js';
import { store } from '../core/state/index.js';
import { clearSession } from '../core/api-client/index.js';
import { createLogger } from '../core/logger/index.js';

// Side-effect imports to register custom elements used in #renderShell
import './sidebar.js';
import './header.js';
import './main-slot.js';

const log = createLogger({ app: 'web', module: 'app-shell' });

export class AppShell extends BaseComponent {
  static componentName = 'app-shell';

  #modules = [];
  #mainSlot = null;
  #sidebar = null;

  constructor() {
    super();
    this.#modules = [];
  }

  /**
   * Initialize the app shell with module configurations.
   * @param {Array} modules Module config objects from module registry
   * @param {object} ctx Application context
   */
  async init(modules, ctx) {
    this.#modules = modules;
    window.__appCtx = ctx;

    // Register all module routes
    for (const mod of modules) {
      registerModuleRoutes(mod);
    }

    // Init router
    initRouter();

    // Render the shell
    this.#renderShell();

    // Handle route changes
    on('router:change', ({ route }) => {
      if (route) {
        this.#mainSlot.mountModule(route.moduleConfig, ctx);
        this.#sidebar.setModules(modules);
      }
    });

    // Handle sidebar toggle (mobile)
    on('sidebar:toggle', () => {
      const sidebar = this.q('app-sidebar');
      if (sidebar) {
        sidebar.style.transform = sidebar.style.transform === 'translateX(0)' ? 'translateX(-100%)' : 'translateX(0)';
      }
    });

    // Handle auth session expiry
    on('auth:session-expired', () => {
      clearSession();
      window.location.href = '/login';
    });

    // Trigger initial route — the router:change handler above will
    // handle mounting via this.#mainSlot.mountModule(), so we do NOT
    // call mountModule again here (would double-mount).
    handleRouteChange();

    log.info('app shell initialized');
  }

  #renderShell() {
    this.innerHTML = '';

    // Main slot
    this.#mainSlot = document.createElement('main-slot');
    this.appendChild(this.#mainSlot);

    // Sidebar
    this.#sidebar = document.createElement('app-sidebar');
    this.#sidebar.setModules(this.#modules);
    this.appendChild(this.#sidebar);

    // Header
    const header = document.createElement('app-header');
    this.appendChild(header);
  }
}

if (!customElements.get('app-shell')) {
  customElements.define('app-shell', AppShell);
}