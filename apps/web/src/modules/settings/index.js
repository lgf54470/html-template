import { applyTheme } from '../../core/theme/theme.js';
import { createSettingsApi } from './api.js';

let cleanup = () => {};

export async function mount(container, ctx) {
  await ctx.i18n.loadModule('settings');
  const api = createSettingsApi(ctx.api);
  const view = document.createElement('section');
  view.className = 'module-view settings-view stack';
  const title = document.createElement('h2');
  title.textContent = ctx.i18n.t('settings.menu.title');
  const label = document.createElement('label');
  label.textContent = ctx.i18n.t('common.theme');
  const select = document.createElement('select');
  [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']].forEach(([value, text]) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.append(option);
  });
  label.append(select);
  const status = document.createElement('p');
  status.className = 'muted settings__status';
  view.append(title, label, status);
  container.append(view);
  try {
    const display = await api.getDisplay();
    select.value = display.theme;
    applyTheme(display.theme);
  } catch (error) {
    status.textContent = error.message;
  }
  select.addEventListener('change', async () => {
    applyTheme(select.value);
    try {
      await api.updateDisplay({ theme: select.value });
      status.textContent = 'Saved';
      ctx.logger?.info('theme preference saved', { theme: select.value });
    } catch (error) {
      status.textContent = error.message;
      ctx.logger?.error('theme preference failed', error);
    }
  });
  cleanup = () => view.remove();
}

export function unmount() { cleanup(); cleanup = () => {}; }
