import { loadModuleLocale } from '../../core/i18n/index.js';

let _view = null;

export async function mount(container, ctx) {
  await loadModuleLocale('chat');
  _view = document.createElement('div');
  _view.style.padding = 'var(--space-4)';

  const title = document.createElement('h1');
  title.textContent = ctx.t ? ctx.t('nav.chat') : 'Chat';
  Object.assign(title.style, {
    fontSize: 'var(--font-size-2xl)',
    fontWeight: 'var(--font-weight-bold)',
    marginBottom: 'var(--space-4)',
  });

  _view.appendChild(title);
  _view.appendChild(document.createTextNode('Chat module — conversations will appear here.'));
  container.appendChild(_view);
}

export function unmount() {
  if (_view) { _view.remove(); _view = null; }
}