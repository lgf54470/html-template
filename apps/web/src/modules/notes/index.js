import { createLogger } from '../../core/logger/logger.js';
import { createNotesApi } from './api.js';
import { registerNotesState } from './state.js';

const logger = createLogger({ app: 'web', module: 'notes' });
let cleanup = () => {};

export async function mount(container, ctx) {
  const state = registerNotesState(ctx.storeApi);
  const api = createNotesApi(ctx.eventBus);
  const view = document.createElement('section');
  view.className = 'module-view notes-view stack';
  view.innerHTML = '<div class="row"><h2>Notes</h2><button type="button" class="notes__refresh">Refresh</button></div><div class="notes__list"></div>';
  container.append(view);
  const list = view.querySelector('.notes__list');
  async function load() {
    state.loading = true;
    try {
      const result = await api.list();
      state.items = result.items;
      state.nextCursor = result.nextCursor;
      render(list, state.items);
      logger.info('notes list loaded', { count: state.items.length });
    } catch (error) {
      state.error = error.message;
      list.textContent = error.message;
      logger.error('notes list failed', error);
    } finally { state.loading = false; }
  }
  view.querySelector('.notes__refresh').addEventListener('click', load);
  await load();
  cleanup = () => view.remove();
}

export function unmount() { cleanup(); cleanup = () => {}; }

function render(list, items) {
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement('empty-state');
    empty.setAttribute('title', 'No notes');
    empty.setAttribute('description', 'Create your first note when the editor is enabled.');
    list.append(empty);
    return;
  }
  items.forEach((note) => {
    const card = document.createElement('ui-card');
    const title = document.createElement('strong');
    title.textContent = note.title;
    const content = document.createElement('p');
    content.textContent = note.content;
    card.append(title, content);
    list.append(card);
  });
}
