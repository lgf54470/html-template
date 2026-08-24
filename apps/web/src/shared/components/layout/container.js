/**
 * Container — content width constraint with responsive padding.
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Container extends BaseComponent {
  static componentName = 'ui-container';

  render() {
    this.style.maxWidth = 'var(--bp-xl)';
    this.style.marginInline = 'auto';
    this.style.paddingInline = 'var(--space-4)';
    this.style.width = '100%';
  }
}

if (!customElements.get('ui-container')) {
  customElements.define('ui-container', Container);
}