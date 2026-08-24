import { createLogger } from '../../core/logger/logger.js';
import { getSummary } from './api.js';

const logger = createLogger({ app: 'web', module: 'dashboard' });
let cleanup = () => {};

export async function mount(container, ctx) {
  await ctx.i18n.loadModule('dashboard');
  const wrapper = document.createElement('section');
  wrapper.className = 'module-view dashboard-view stack';
  const heading = document.createElement('h2');
  heading.textContent = ctx.i18n.t('dashboard.menu.title');
  const status = document.createElement('p');
  status.className = 'muted';
  status.textContent = ctx.i18n.t('common.loading');
  wrapper.append(heading, status);
  container.append(wrapper);
  try {
    const data = await getSummary(ctx.api);
    status.textContent = data.status === 'ready' ? 'Architecture runtime is ready.' : 'Runtime status unavailable.';
    const cards = document.createElement('div');
    cards.className = 'grid dashboard-cards';
    data.cards.forEach((card) => {
      const element = document.createElement('ui-card');
      const value = document.createElement('strong');
      const label = document.createElement('span');
      value.textContent = card.value;
      label.className = 'muted';
      label.textContent = ctx.i18n.t(card.labelKey);
      element.append(value, label);
      cards.append(element);
    });
    wrapper.append(cards);
    logger.info('dashboard mounted', { serverTime: data.serverTime });
  } catch (error) {
    status.textContent = error.message;
    logger.error('dashboard failed to load', error);
  }
  cleanup = () => wrapper.remove();
}

export function unmount() { cleanup(); cleanup = () => {}; }
