/**
 * shared/components/composed/toast —— 全局轻提示（替代 window.alert，AGENTS.md 红线 8）。
 *
 * 用法：toast.show({ title, description, variant: 'success'|'error'|'info'|'warning' });
 * 自动挂载到浮层通道，3.5s 后自动消失，可手动关闭。
 */

import { h } from '../../utils/dom.js';
import { ensureOverlayRoot } from './overlay.js';

export const toast = {
  show({ title = '', description = '', variant = 'info', duration = 3500 }) {
    const root = ensureOverlayRoot();
    let container = root.querySelector('.fb-toast-container');
    if (!container) {
      container = h('div', { class: 'fb-toast-container' });
      root.appendChild(container);
    }

    const item = h('div', {
      class: `fb-toast fb-toast--${variant}`,
      role: 'status',
    }, [
      h('div', { class: 'fb-toast__content' }, [
        title ? h('p', { class: 'fb-toast__title' }, title) : null,
        description ? h('p', { class: 'fb-toast__description' }, description) : null,
      ]),
      h('button', { class: 'fb-toast__close', 'aria-label': 'dismiss', onClick: () => item.remove() }, '×'),
    ]);
    container.appendChild(item);

    const timer = setTimeout(() => item.remove(), duration);
    item.addEventListener('click', () => clearTimeout(timer));
    return item;
  },
};
