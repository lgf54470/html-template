const PREFERENCES = ['system', 'dark', 'light'];
const STORAGE_KEY = 'freebuff.theme.preference';

function systemIsDark() {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function resolveTheme(preference) {
  return preference === 'system' ? (systemIsDark() ? 'dark' : 'light') : preference;
}

export function applyTheme(preference = 'system') {
  const safePreference = PREFERENCES.includes(preference) ? preference : 'system';
  if (globalThis.document?.documentElement) {
    document.documentElement.dataset.themePref = safePreference;
    document.documentElement.dataset.theme = resolveTheme(safePreference);
  }
  globalThis.localStorage?.setItem(STORAGE_KEY, safePreference);
  return safePreference;
}

export function initTheme() {
  const preference = globalThis.localStorage?.getItem(STORAGE_KEY) ?? 'system';
  applyTheme(preference);
  const media = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  media?.addEventListener('change', () => {
    if (document.documentElement.dataset.themePref === 'system') applyTheme('system');
  });
  return preference;
}
