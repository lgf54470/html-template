/**
 * Theme — three-mode (system | dark | light) color scheme management (ARCHITECTURE.md § 5.3).
 *
 * data-theme-pref: stored preference (system | dark | light)
 * data-theme: actual applied theme (dark | light), computed from pref + system
 */

import { emit, on } from '../event-bus/index.js';
import { createLogger } from '../logger/index.js';

const log = createLogger({ app: 'web', module: 'theme' });

const THEME_PREF_KEY = 'theme:pref';
let mediaQuery;

/**
 * Get the current effective theme.
 * @returns {'dark' | 'light'}
 */
export function getTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/**
 * Get the user's raw preference.
 * @returns {'system' | 'dark' | 'light'}
 */
export function getThemePref() {
  return document.documentElement.getAttribute('data-theme-pref') || 'system';
}

/**
 * Apply a theme preference.
 * @param {'system' | 'dark' | 'light'} pref
 */
export function setThemePref(pref) {
  document.documentElement.setAttribute('data-theme-pref', pref);
  localStorage.setItem(THEME_PREF_KEY, pref);
  applyTheme(pref);
  emit('theme:changed', { pref, theme: getTheme() });
  log.info('theme preference changed', { pref, theme: getTheme() });
}

function applyTheme(pref) {
  if (pref === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  } else {
    document.documentElement.setAttribute('data-theme', pref);
  }
}

/**
 * Initialize theme system.
 * Must be called early to set up system preference listener.
 */
export function initTheme() {
  const saved = localStorage.getItem(THEME_PREF_KEY) || 'system';
  document.documentElement.setAttribute('data-theme-pref', saved);
  applyTheme(saved);

  // Listen for system theme changes
  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', () => {
    if (getThemePref() === 'system') {
      applyTheme('system');
      emit('theme:changed', { pref: 'system', theme: getTheme() });
    }
  });

  log.debug('theme initialized', { pref: saved, theme: getTheme() });
}