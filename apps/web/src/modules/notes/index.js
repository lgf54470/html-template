import { loadModuleLocale } from '../../core/i18n/index.js';
import { apiRequest } from '../../core/api-client/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'web', module: 'notes' });

let _view = null;

export async function mount(container, ctx) {
  await loadModuleLocale('notes');
  _view = document.createElement('div');
  _view.style.padding = 'var(--space-4)';

  const title = document.createElement('h1');
  title.textContent = ctx.t ? ctx.t('nav.notes') : 'Notes';
  Object.assign(title.style, {
    fontSize: 'var(--font-size-2xl)',
    fontWeight: 'var(--font-weight-bold)',
    marginBottom: 'var(--space-4)',
  });

  _view.appendChild(title);
  _view.appendChild(document.createTextNode('Notes module — create and manage your notes.'));
  container.appendChild(_view);
}

export function unmount() {
  if (_view) { _view.remove(); _view = null; }
}