/**
 * Server-side i18n — error message localization.
 */

const locales = {};

/**
 * Load locale data for a language.
 * @param {string} lang e.g. 'zh-CN', 'en'
 * @param {object} data key-value pairs
 */
export function loadLocale(lang, data) {
  locales[lang] = { ...locales[lang], ...data };
}

/**
 * Translate a key, falling back to key itself if not found.
 * @param {string} key
 * @param {string} [lang='zh-CN']
 * @param {object} [params]
 * @returns {string}
 */
export function t(key, lang = 'zh-CN', params = {}) {
  const value = locales[lang]?.[key] || key;
  return value.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
}

/**
 * Get locale from request headers.
 * @param {import('hono').Context} c
 * @returns {string}
 */
export function getLocale(c) {
  const header = c.req.header('X-Locale') || c.req.header('Accept-Language') || '';
  const match = header.match(/^zh-TW|^zh-CN|^en/);
  return match ? match[0] : (process.env.DEFAULT_LOCALE || 'zh-CN');
}