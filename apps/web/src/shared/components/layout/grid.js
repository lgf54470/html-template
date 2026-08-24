/**
 * Grid — CSS Grid layout.
 *
 * Attributes: cols, gap
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Grid extends BaseComponent {
  static componentName = 'ui-grid';

  render() {
    const cols = this.getAttribute('cols') || 'auto-fill';
    const minWidth = this.getAttribute('minWidth') || '250px';
    const gap = this.getAttribute('gap') || '4';

    this.style.display = 'grid';
    this.style.gridTemplateColumns = `repeat(${cols}, minmax(${minWidth}, 1fr))`;
    this.style.gap = `var(--space-${gap})`;
  }
}

if (!customElements.get('ui-grid')) {
  customElements.define('ui-grid', Grid);
}