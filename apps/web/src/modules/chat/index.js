/**
 * chat 模块入口（懒加载）。
 */
import { loadStylesheet } from '../../core/styles/index.js';
import { createChatApi } from './api.js';
import { registerChatState, CHAT_SLICE } from './state.js';
import './views/chat-conversation/chat-conversation-view.js';

let activeView = null;

export async function mount(container, ctx) {
  await Promise.all([
    loadStylesheet(new URL('./styles.css', import.meta.url).href),
    ctx.i18n.loadModule('chat'),
  ]);
  const api = createChatApi(ctx.apiClient);
  registerChatState(ctx.store);

  const view = document.createElement('fb-chat-conversation-view');
  view.api = api;
  view.store = ctx.store;
  view.slice = CHAT_SLICE;
  view.t = ctx.i18n.t.bind(ctx.i18n);
  view.logger = ctx.logger;
  container.replaceChildren(view);
  activeView = view;
  return () => unmount();
}

export function unmount() {
  activeView = null;
}
