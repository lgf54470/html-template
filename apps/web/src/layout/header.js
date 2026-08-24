/**
 * Header — top bar with breadcrumb, theme toggle, logout.
 */

import { BaseComponent } from '../core/component/index.js';
import { icon } from '../shared/icons/index.js';
import { getThemePref, setThemePref } from '../core/theme/index.js';
import { emit, on } from '../core/event-bus/index.js';
import { createLogger } from '../core/logger/index.js';

const log = createLogger({ app: 'web', module: 'header' });

export class AppHeader extends BaseComponent {
  static componentName = 'app-header';

  #breadcrumb;

  render() {
    const t = this.ctx?.t || ((k) => k);
    this.innerHTML = '';
    this.className = 'app-shell__header';

    Object.assign(this.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 'var(--header-height)',
      paddingInline: 'var(--space-4)',
      borderBottom: '1px solid hsl(var(--color-border))',
      backgroundColor: 'hsl(var(--color-background))',
      position: 'sticky',
      top: 0,
      zIndex: 10,
    });

    // Left: mobile menu toggle + breadcrumb
    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.alignItems = 'center';
    left.style.gap = 'var(--space-2)';

    const menuBtn = document.createElement('button');
    menuBtn.className = 'header__menu-btn';
    menuBtn.appendChild(icon('menu', { size: 20 }));
    Object.assign(menuBtn.style, {
      display: 'none',
      padding: 'var(--space-1)',
      color: 'hsl(var(--color-foreground))',
    });
    menuBtn.addEventListener('click', () => emit('sidebar:toggle', {}));
    left.appendChild(menuBtn);

    this.#breadcrumb = document.createElement('span');
    this.#breadcrumb.textContent = t('app.title');
    this.#breadcrumb.style.fontWeight = 'var(--font-weight-medium)';
    this.#breadcrumb.style.fontSize = 'var(--font-size-sm)';
    left.appendChild(this.#breadcrumb);

    // Right: actions
    const right = document.createElement('div');
    right.style.display = 'flex';
    right.style.alignItems = 'center';
    right.style.gap = 'var(--space-2)';

    // Theme toggle
    const themeBtn = document.createElement('button');
    const currentPref = getThemePref();
    const themeIconMap = { dark: 'moon', light: 'sun', system: 'monitor' };
    const themeIcon = themeIconMap[currentPref] || 'monitor';

    themeBtn.appendChild(icon(themeIcon, { size: 18 }));
    Object.assign(themeBtn.style, {
      padding: 'var(--space-2)',
      borderRadius: 'var(--radius)',
      color: 'hsl(var(--color-foreground))',
    });
    themeBtn.title = `Theme: ${currentPref}`;

    themeBtn.addEventListener('click', () => {
      const prefs = ['system', 'light', 'dark'];
      const current = getThemePref();
      const next = prefs[(prefs.indexOf(current) + 1) % prefs.length];
      setThemePref(next);
      const newIcon = themeIconMap[next] || 'monitor';
      themeBtn.innerHTML = '';
      themeBtn.appendChild(icon(newIcon, { size: 18 }));
      themeBtn.title = `Theme: ${next}`;
    });
    right.appendChild(themeBtn);

    // Logout
    const logoutBtn = document.createElement('button');
    logoutBtn.appendChild(icon('log-out', { size: 18 }));
    Object.assign(logoutBtn.style, {
      padding: 'var(--space-2)',
      borderRadius: 'var(--radius)',
      color: 'hsl(var(--color-muted-foreground))',
    });
    logoutBtn.addEventListener('click', () => {
      sessionStorage.removeItem('session:token');
      localStorage.removeItem('session:token');
      window.location.href = '/login';
    });
    right.appendChild(logoutBtn);

    this.appendChild(left);
    this.appendChild(right);
  }
}

if (!customElements.get('app-header')) {
  customElements.define('app-header', AppHeader);
}