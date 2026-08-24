import { loadModuleLocale, getLocale, setLocale } from '../../core/i18n/index.js';
import { getThemePref, setThemePref } from '../../core/theme/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'web', module: 'settings' });

let _view = null;

export async function mount(container, ctx) {
  await loadModuleLocale('settings');

  _view = document.createElement('div');
  _view.style.padding = 'var(--space-4)';
  _view.style.maxWidth = '40rem';

  const title = document.createElement('h1');
  title.textContent = ctx.t ? ctx.t('nav.settings') : 'Settings';
  Object.assign(title.style, {
    fontSize: 'var(--font-size-2xl)',
    fontWeight: 'var(--font-weight-bold)',
    marginBottom: 'var(--space-6)',
  });
  _view.appendChild(title);

  // Theme section
  _view.appendChild(renderSection(ctx.t, 'Theme', () => {
    const seg = document.createElement('ui-segmented-control');
    seg.setOptions([
      { value: 'system', label: ctx.t('theme.system'), selected: getThemePref() === 'system' },
      { value: 'light', label: ctx.t('theme.light'), selected: getThemePref() === 'light' },
      { value: 'dark', label: ctx.t('theme.dark'), selected: getThemePref() === 'dark' },
    ]);
    seg.addEventListener('ui:change', (e) => setThemePref(e.detail.value));
    return seg;
  }));

  // Language section
  _view.appendChild(renderSection(ctx.t, 'Language', () => {
    const seg = document.createElement('ui-segmented-control');
    seg.setOptions([
      { value: 'zh-CN', label: '简体中文', selected: getLocale() === 'zh-CN' },
      { value: 'zh-TW', label: '繁體中文', selected: getLocale() === 'zh-TW' },
      { value: 'en', label: 'English', selected: getLocale() === 'en' },
    ]);
    seg.addEventListener('ui:change', (e) => setLocale(e.detail.value));
    return seg;
  }));

  container.appendChild(_view);
}

function renderSection(t, label, renderContent) {
  const sec = document.createElement('div');
  Object.assign(sec.style, {
    padding: 'var(--space-4)',
    backgroundColor: 'hsl(var(--color-card))',
    border: '1px solid hsl(var(--color-border))',
    borderRadius: 'var(--radius-lg)',
    marginBottom: 'var(--space-4)',
  });

  const h = document.createElement('h2');
  h.textContent = label;
  Object.assign(h.style, {
    fontSize: 'var(--font-size-base)',
    fontWeight: 'var(--font-weight-semibold)',
    marginBottom: 'var(--space-3)',
  });
  sec.appendChild(h);

  const content = renderContent();
  if (content) sec.appendChild(content);
  return sec;
}

export function unmount() {
  if (_view) { _view.remove(); _view = null; }
}