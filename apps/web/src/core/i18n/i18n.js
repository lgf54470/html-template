const coreFallback = {
  'common.loading': 'Loading',
  'common.logout': 'Logout',
  'common.login': 'Log in',
  'common.password': 'Password',
  'common.sessionDuration': 'Session duration',
  'common.keepUntilClose': 'Keep signed in until browser closes',
  'common.loginFailed': 'Login failed',
  'common.theme': 'Theme',
  'common.locale': 'Language',
  'common.ready': 'Ready',
};

export function createI18n({ eventBus, defaultLocale = 'zh-CN', baseUrl = '' } = {}) {
  let locale = globalThis.__APP_CONFIG__?.defaultLocale ?? defaultLocale;
  let core = { ...coreFallback };
  const modules = new Map();

  async function loadJson(path) {
    const response = await fetch(`${baseUrl}${path}`);
    if (!response.ok) throw new Error(`Locale request failed: ${response.status}`);
    return response.json();
  }

  async function init() {
    document.documentElement.lang = locale;
    try { core = { ...coreFallback, ...(await loadJson(`/src/core/i18n/locales/${locale}.json`)) }; } catch { /* fallback keeps first paint usable */ }
  }

  async function loadModule(moduleId) {
    if (modules.has(moduleId)) return;
    try { modules.set(moduleId, await loadJson(`/src/modules/${moduleId}/locales/${locale}.json`)); } catch { modules.set(moduleId, {}); }
  }

  function translate(key, params = {}) {
    const value = [...modules.values()].map((bundle) => bundle[key]).find(Boolean) ?? core[key] ?? key;
    return String(value).replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? `{${name}}`));
  }

  return {
    init,
    loadModule,
    t: translate,
    getLocale: () => locale,
    setLocale(nextLocale) {
      locale = nextLocale;
      document.documentElement.lang = locale;
      modules.clear();
      eventBus?.emit('i18n:locale-changed', locale);
    },
  };
}
