/**
 * Sidebar — navigation sidebar with module menu items.
 * Responsive: full width (desktop), collapsed icons (tablet), drawer (mobile).
 *
 * PERF-001: On route changes only updates active-state CSS; avoids full DOM rebuild
 * unless the module list actually changes.
 */

import { BaseComponent } from '../core/component/index.js';
import { icon } from '../shared/icons/index.js';
import { navigate, getCurrentModuleId } from '../core/router/index.js';
import { createLogger } from '../core/logger/index.js';

const log = createLogger({ app: 'web', module: 'sidebar' });

function sameModuleIds(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].id !== b[i].id) return false;
  }
  return true;
}

export class AppSidebar extends BaseComponent {
  static componentName = 'app-sidebar';

  #modules = [];
  #rendered = false;

  setModules(modules) {
    const filtered = modules.filter(m => m.id !== 'auth');
    // PERF-001: Only fully re-render if the module list actually changed
    if (this.#rendered && sameModuleIds(this.#modules, filtered)) {
      this.#updateActive();
      return;
    }
    this.#modules = filtered;
    this.render();
    this.#rendered = true;
  }

  /**
   * Update only the active-state styling — no DOM destruction/recreation.
   */
  #updateActive() {
    const currentModuleId = getCurrentModuleId();
    for (const item of this.querySelectorAll('.sidebar__item')) {
      const modId = item.dataset.moduleId;
      const isActive = modId === currentModuleId;
      Object.assign(item.style, {
        fontWeight: isActive ? 'var(--font-weight-semibold)' : 'var(--font-weight-normal)',
        color: isActive ? 'hsl(var(--color-primary))' : 'hsl(var(--color-muted-foreground))',
        backgroundColor: isActive ? 'hsl(var(--color-muted))' : 'transparent',
      });
    }
  }

  render() {
    const t = this.ctx?.t || ((k) => k);
    const currentModuleId = getCurrentModuleId();
    this.innerHTML = '';
    this.className = 'app-shell__sidebar';

    // Logo area
    const logo = document.createElement('div');
    logo.className = 'sidebar__logo';
    logo.textContent = 'VT';
    Object.assign(logo.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: 'var(--header-height)',
      fontSize: 'var(--font-size-lg)',
      fontWeight: 'var(--font-weight-bold)',
      letterSpacing: '0.05em',
      color: 'hsl(var(--color-foreground))',
      borderBottom: '1px solid hsl(var(--color-border))',
    });
    this.appendChild(logo);

    // Nav items
    const nav = document.createElement('nav');
    nav.className = 'sidebar__nav';
    Object.assign(nav.style, {
      padding: 'var(--space-2)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-1)',
    });

    for (const mod of this.#modules) {
      const isActive = mod.id === currentModuleId;
      const defaultPath = mod.children?.[0]?.path || '/';

      const item = document.createElement('button');
      item.className = 'sidebar__item';
      item.dataset.moduleId = mod.id;

      const iconEl = icon(mod.icon || 'layout-dashboard', { size: 20 });
      iconEl.style.flexShrink = '0';

      const label = document.createElement('span');
      label.className = 'sidebar__item-label';
      label.textContent = t(mod.labelKey) || mod.id;

      Object.assign(item.style, {
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        width: '100%',
        padding: 'var(--space-2) var(--space-3)',
        fontSize: 'var(--font-size-sm)',
        fontWeight: isActive ? 'var(--font-weight-semibold)' : 'var(--font-weight-normal)',
        color: isActive ? 'hsl(var(--color-primary))' : 'hsl(var(--color-muted-foreground))',
        backgroundColor: isActive ? 'hsl(var(--color-muted))' : 'transparent',
        borderRadius: 'var(--radius)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
        border: 'none',
        textAlign: 'left',
      });

      item.appendChild(iconEl);
      item.appendChild(label);
      item.addEventListener('click', () => navigate(defaultPath));
      nav.appendChild(item);
    }

    this.appendChild(nav);
  }
}

if (!customElements.get('app-sidebar')) {
  customElements.define('app-sidebar', AppSidebar);
}