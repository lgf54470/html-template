import { BaseComponent } from '../../../core/component/base-component.js';

export class UiInput extends BaseComponent {
  constructor() { super('ui-input'); }
  connectedCallback() {
    const input = document.createElement('input');
    input.className = 'ui-input';
    input.type = this.getAttribute('type') ?? 'text';
    input.name = this.getAttribute('name') ?? '';
    input.placeholder = this.getAttribute('placeholder') ?? '';
    input.required = this.hasAttribute('required');
    this.replaceChildren(input);
  }
  get value() { return this.firstElementChild?.value ?? ''; }
  set value(value) { if (this.firstElementChild) this.firstElementChild.value = value; }
}

if (!customElements.get('ui-input')) customElements.define('ui-input', UiInput);
