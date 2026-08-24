/**
 * Frontend i18n — translation lookup, locale switching, lazy module locale loading.
 *
 * Usage:
 *   const t = await i18n.init({ locale: 'zh-CN' });
 *   t('notes.menu.title');
 */

import { emit, on } from '../event-bus/index.js';
import { createLogger } from '../logger/index.js';

const log = createLogger({ app: 'web', module: 'i18n' });

const locales = {};         // lang -> { key: value }
const loadedModules = new Set();
let currentLocale = 'zh-CN';

/**
 * Load a locale JSON file from a URL.
 * @param {string} url
 * @returns {Promise<object>}
 */
async function loadLocaleFile(url) {
  try {
    // Exemption from api-client: locale JSON files are static resources,
    // not API endpoints — they do not need auth headers or error normalization.
    // (AGENTS.md § 4.4 exemption, documented in 合规审计报告 P3-18)
    const resp = await fetch(url);
    if (!resp.ok) {
      log.warn('locale file not found', { url, status: resp.status });
      return {};
    }
    return resp.json();
  } catch (err) {
    log.error('failed to load locale', err, { url });
    return {};
  }
}

/**
 * Initialize the i18n system.
 * @param {{ locale?: string }} [opts]
 * @returns {Promise<(key: string, params?: object) => string>}
 */
export async function initI18n(opts = {}) {
  currentLocale = opts.locale || localStorage.getItem('locale') || navigator.language || 'zh-CN';

  // Load core locale
  const coreLocale = await loadLocaleFile(`/src/core/i18n/locales/${currentLocale}.json`);
  locales[currentLocale] = coreLocale;

  // Listen for locale changes
  on('i18n:locale-changed', ({ locale }) => {
    currentLocale = locale;
    document.documentElement.lang = locale;
    localStorage.setItem('locale', locale);
  });

  // Set initial lang attribute
  document.documentElement.lang = currentLocale;

  return t;
}

/**
 * Load a module's locale file.
 * @param {string} moduleId
 */
export async function loadModuleLocale(moduleId) {
  if (loadedModules.has(`${moduleId}:${currentLocale}`)) return;
  const modLocale = await loadLocaleFile(`/src/modules/${moduleId}/locales/${currentLocale}.json`);
  locales[currentLocale] = { ...locales[currentLocale], ...modLocale };
  loadedModules.add(`${moduleId}:${currentLocale}`);
}

/**
 * Translate a key.
 * @param {string} key
 * @param {object} [params]
 * @returns {string}
 */
export function t(key, params = {}) {
  const value = locales[currentLocale]?.[key] || key;
  // PERF-013: Skip regex if no interpolation params are present
  if (!value.includes('{')) return value;
  return value.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
}

/**
 * Switch locale.
 * @param {string} locale 'zh-CN' | 'zh-TW' | 'en'
 */
export async function setLocale(locale) {
  if (locale === currentLocale) return;
  // Clear module locale cache for the new language
  loadedModules.clear();
  locales[locale] = {};

  const coreLocale = await loadLocaleFile(`/src/core/i18n/locales/${locale}.json`);
  locales[locale] = coreLocale;
  currentLocale = locale;

  emit('i18n:locale-changed', { locale });
  log.info('locale changed', { locale });
}

export function getLocale() {
  return currentLocale;
}