/**
 * Stack — vertical flex layout.
 *
 * Attributes: gap, align, justify
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Stack extends BaseComponent {
  static componentName = 'ui-stack';

  render() {
    const gap = this.getAttribute('gap') || '3';
    const align = this.getAttribute('align') || 'stretch';
    const justify = this.getAttribute('justify') || 'flex-start';

    this.style.display = 'flex';
    this.style.flexDirection = 'column';
    this.style.gap = `var(--space-${gap})`;
    this.style.alignItems = align;
    this.style.justifyContent = justify;
    this.style.width = this.getAttribute('fullWidth') !== null ? '100%' : '';
  }
}

if (!customElements.get('ui-stack')) {
  customElements.define('ui-stack', Stack);
}