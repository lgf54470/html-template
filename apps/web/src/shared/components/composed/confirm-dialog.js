/**
 * shared/components/composed/confirm-dialog —— 确认对话框（替代 window.confirm，AGENTS.md 红线 8）。
 *
 * 用法：
 *   const ok = await confirmDialog.show({ title: '确认删除？', description: '此操作不可撤销' });
 */

import { h } from '../../utils/dom.js';
import { showDialog } from './dialog.js';

export const confirmDialog = {
  /**
   * @param {{ title?: string; description?: string; confirmText?: string; cancelText?: string; variant?: 'default'|'destructive' }} opts
   * @returns {Promise<boolean>} resolve(true) 确认，resolve(false) 取消
   */
  show({ title = '确认操作？', description = '', confirmText = '确认', cancelText = '取消', variant = 'destructive' }) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        dialog.remove();
        resolve(result);
      };
      const dialog = showDialog({
        title,
        size: 'sm',
        // description 作为内容在渲染前就位，避免对话框渲染时机竞争
        content: description ? h('p', { class: 'fb-confirm__description' }, description) : null,
        footer: h('div', { class: 'fb-confirm__actions' }, [
          h('button', { class: 'fb-btn fb-btn--outline', onClick: () => finish(false) }, cancelText),
          h('button', { class: `fb-btn fb-btn--${variant}`, onClick: () => finish(true) }, confirmText),
        ]),
      });
      dialog.addEventListener('close', () => finish(false));
    });
  },
};
