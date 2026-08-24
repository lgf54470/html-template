/**
 * ConfirmDialog — yes/no confirmation modal.
 */

import { dialogApi } from './dialog.js';

export const confirmDialog = {
  /**
   * Show a confirmation dialog.
   * @param {{ title: string, message: string, confirmLabel?: string, cancelLabel?: string, variant?: string }} opts
   * @returns {Promise<boolean>}
   */
  async show({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', variant = 'default' }) {
    const footer = document.createElement('div');
    footer.style.display = 'flex';
    footer.style.gap = 'var(--space-2)';

    const cancelBtn = document.createElement('ui-button');
    cancelBtn.setAttribute('variant', 'outline');
    cancelBtn.textContent = cancelLabel;

    const confirmBtn = document.createElement('ui-button');
    confirmBtn.setAttribute('variant', variant === 'destructive' ? 'destructive' : 'default');
    confirmBtn.textContent = confirmLabel;

    footer.appendChild(cancelBtn);
    footer.appendChild(confirmBtn);

    const result = await new Promise((resolve) => {
      cancelBtn.addEventListener('click', () => resolve(false), { once: true });
      confirmBtn.addEventListener('click', () => resolve(true), { once: true });
      dialogApi.show({ title, content: message, footer });
    });

    return result;
  },
};