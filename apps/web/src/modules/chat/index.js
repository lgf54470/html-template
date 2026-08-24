import { createLogger } from '../../core/logger/logger.js';
import { getChatStatus } from './api.js';

const logger = createLogger({ app: 'web', module: 'chat' });
let cleanup = () => {};

export async function mount(container, ctx) {
  await ctx.i18n.loadModule('chat');
  const view = document.createElement('section');
  view.className = 'module-view stack';
  const title = document.createElement('h2');
  title.textContent = ctx.i18n.t('chat.menu.title');
  const status = document.createElement('p');
  status.className = 'muted';
  status.textContent = ctx.i18n.t('common.loading');
  view.append(title, status);
  container.append(view);
  try {
    const data = await getChatStatus(ctx.api);
    status.textContent = data.message;
    logger.info('chat status rendered', { enabled: data.enabled });
  } catch (error) {
    status.textContent = error.message;
    logger.error('chat status failed', error);
  }
  cleanup = () => view.remove();
}

export function unmount() { cleanup(); cleanup = () => {}; }
