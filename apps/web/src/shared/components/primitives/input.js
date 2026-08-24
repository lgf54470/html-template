/**
 * Input — text input control.
 */

import { BaseComponent } from '../../../core/component/index.js';

export class Input extends BaseComponent {
  static componentName = 'ui-input';

  static get observedAttributes() {
    return ['placeholder', 'type', 'value', 'disabled'];
  }

  constructor() {
    super();
    this._input = null;
  }

  get value() { return this._input?.value || ''; }
  set value(v) { if (this._input) this._input.value = v; }

  render() {
    const type = this.getAttribute('type') || 'text';
    const placeholder = this.getAttribute('placeholder') || '';
    const value = this.getAttribute('value') || '';

    this.innerHTML = '';
    this._input = document.createElement('input');
    this._input.type = type;
    this._input.placeholder = placeholder;
    this._input.disabled = this.hasAttribute('disabled');

    Object.assign(this._input.style, {
      width: '100%',
      height: '2.5rem',
      paddingInline: 'var(--space-3)',
      fontSize: 'var(--font-size-sm)',
      color: 'hsl(var(--color-foreground))',
      backgroundColor: 'hsl(var(--color-background))',
      border: '1px solid hsl(var(--color-input))',
      borderRadius: 'var(--radius)',
      outline: 'none',
      transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
    });

    if (value) this._input.value = value;

    this._input.addEventListener('input', () => {
      this.emitEvent('ui:input', { value: this._input.value });
    });

    this.appendChild(this._input);
  }
}

if (!customElements.get('ui-input')) {
  customElements.define('ui-input', Input);
}