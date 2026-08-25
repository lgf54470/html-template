/**
 * notes 模块入口（懒加载）。
 *
 * 根据路由选择视图：/notes → 列表；/notes/new 与 /notes/:id → 编辑器。
 * 子视图之间不互相 import（边界规则），由本入口按 route.child.id 装配。
 */
import { loadStylesheet } from '../../core/styles/index.js';
import { createNotesApi } from './api.js';
import { registerNotesState, NOTES_SLICE } from './state.js';
import './views/notes-list/notes-list-view.js';
import './views/note-editor/note-editor-view.js';

let activeView = null;

export async function mount(container, ctx) {
  await Promise.all([
    loadStylesheet(new URL('./styles.css', import.meta.url).href),
    ctx.i18n.loadModule('notes'),
  ]);
  const api = createNotesApi(ctx.apiClient);
  registerNotesState(ctx.store);

  const isEditor = ctx.route.child.id === 'note-editor';
  const view = isEditor
    ? document.createElement('fb-note-editor-view')
    : document.createElement('fb-notes-list-view');

  view.api = api;
  view.store = ctx.store;
  view.slice = NOTES_SLICE;
  view.t = ctx.i18n.t.bind(ctx.i18n);
  view.logger = ctx.logger;
  view.navigate = ctx.navigate;
  if (isEditor) view.noteId = ctx.params?.id ?? null;

  container.replaceChildren(view);
  activeView = view;
  return () => unmount();
}

export function unmount() {
  activeView = null;
}
