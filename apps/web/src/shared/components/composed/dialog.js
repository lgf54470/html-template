/**
 * Dialog — modal overlay. The ONLY legal way to create floating UI outside .app-shell__main.
 * Managed by core; individual modules request dialogs through this component's API.
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Dialog extends BaseComponent {
  static componentName = 'ui-dialog';

  static get observedAttributes() {
    return ['open'];
  }

  constructor() {
    super();
    this._resolve = null;
    this._handleKeyDown = this._handleKeyDown.bind(this);
  }

  show({ title, content, footer }) {
    return new Promise((resolve) => {
      this._resolve = resolve;
      this.setAttribute('open', '');
      this._renderContent(title, content, footer);
    });
  }

  close(result = null) {
    this.removeAttribute('open');
    this.innerHTML = '';
    if (this._resolve) {
      this._resolve(result);
      this._resolve = null;
    }
  }

  _handleKeyDown(e) {
    if (e.key === 'Escape') this.close(null);
  }

  _renderContent(title, content, footer) {
    this.innerHTML = '';

    // Backdrop
    const backdrop = document.createElement('div');
    Object.assign(backdrop.style, {
      position: 'fixed', inset: 0,
      backgroundColor: 'rgb(0 0 0 / 0.5)',
      zIndex: '50',
    });
    backdrop.addEventListener('click', () => this.close(null));

    // Panel
    const panel = document.createElement('div');
    Object.assign(panel.style, {
      position: 'fixed',
      top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: '51',
      backgroundColor: 'hsl(var(--color-background))',
      border: '1px solid hsl(var(--color-border))',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-lg)',
      maxWidth: '90vw',
      maxHeight: '85vh',
      overflow: 'auto',
      minWidth: '20rem',
    });

    // Title bar
    if (title) {
      const titleEl = document.createElement('div');
      titleEl.textContent = title;
      Object.assign(titleEl.style, {
        padding: 'var(--space-4) var(--space-6)',
        fontSize: 'var(--font-size-lg)',
        fontWeight: 'var(--font-weight-semibold)',
        borderBottom: '1px solid hsl(var(--color-border))',
      });
      panel.appendChild(titleEl);
    }

    // Content
    const contentEl = document.createElement('div');
    if (typeof content === 'string') {
      contentEl.textContent = content;
    } else if (content) {
      contentEl.appendChild(content);
    }
    Object.assign(contentEl.style, {
      padding: 'var(--space-4) var(--space-6)',
    });
    panel.appendChild(contentEl);

    // Footer
    if (footer) {
      const footerEl = document.createElement('div');
      if (typeof footer === 'string') {
        footerEl.innerHTML = footer;
      } else {
        footerEl.appendChild(footer);
      }
      Object.assign(footerEl.style, {
        padding: 'var(--space-4) var(--space-6)',
        borderTop: '1px solid hsl(var(--color-border))',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 'var(--space-2)',
      });
      panel.appendChild(footerEl);
    }

    this.appendChild(backdrop);
    this.appendChild(panel);
    document.addEventListener('keydown', this._handleKeyDown);
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this._handleKeyDown);
  }
}

if (!customElements.get('ui-dialog')) {
  customElements.define('ui-dialog', Dialog);
}

// Exported convenience function
let _dialogInstance = null;
function dialog() {
  if (!_dialogInstance) {
    _dialogInstance = document.createElement('ui-dialog');
    document.body.appendChild(_dialogInstance);
  }
  return _dialogInstance;
}

export const dialogApi = {
  show: (opts) => dialog().show(opts),
};