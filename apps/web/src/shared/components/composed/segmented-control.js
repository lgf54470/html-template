/**
 * SegmentedControl — horizontal option selector, used for theme switch
 * and login session duration grid.
 */

import { BaseComponent } from '../../../core/component/index.js';

export class SegmentedControl extends BaseComponent {
  static componentName = 'ui-segmented-control';

  #options = [];

  constructor() {
    super();
    this.#options = [];
  }

  /**
   * Set options for the control.
   * @param {Array<{ value: string, label: string, selected?: boolean }>} options
   */
  setOptions(options) {
    this.#options = options;
    this.render();
  }

  getValue() {
    const selected = this.q('.ui-segmented-item--selected');
    return selected?.dataset.value || null;
  }

  render() {
    this.innerHTML = '';

    const container = document.createElement('div');
    Object.assign(container.style, {
      display: 'inline-flex',
      backgroundColor: 'hsl(var(--color-muted))',
      borderRadius: 'var(--radius)',
      padding: '2px',
      gap: '1px',
    });

    for (const opt of this.#options) {
      const item = document.createElement('button');
      item.type = 'button';
      item.dataset.value = opt.value;
      item.textContent = opt.label;

      const isSelected = opt.selected || false;
      if (isSelected) item.classList.add('ui-segmented-item--selected');

      Object.assign(item.style, {
        paddingBlock: 'var(--space-1)',
        paddingInline: 'var(--space-3)',
        fontSize: 'var(--font-size-sm)',
        fontWeight: 'var(--font-weight-medium)',
        borderRadius: 'calc(var(--radius) - 2px)',
        color: isSelected ? 'hsl(var(--color-foreground))' : 'hsl(var(--color-muted-foreground))',
        backgroundColor: isSelected ? 'hsl(var(--color-background))' : 'transparent',
        border: 'none',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)',
        whiteSpace: 'nowrap',
      });

      item.addEventListener('click', () => {
        this.qa('.ui-segmented-item--selected').forEach(el => {
          el.classList.remove('ui-segmented-item--selected');
          el.style.color = 'hsl(var(--color-muted-foreground))';
          el.style.backgroundColor = 'transparent';
        });
        item.classList.add('ui-segmented-item--selected');
        item.style.color = 'hsl(var(--color-foreground))';
        item.style.backgroundColor = 'hsl(var(--color-background))';
        this.emitEvent('ui:change', { value: opt.value });
      });

      container.appendChild(item);
    }

    this.appendChild(container);
  }
}

if (!customElements.get('ui-segmented-control')) {
  customElements.define('ui-segmented-control', SegmentedControl);
}