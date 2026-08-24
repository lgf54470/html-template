import { BaseComponent } from '../../../core/component/base-component.js';

export class UiButton extends BaseComponent {
  constructor() { super('ui-button'); }
  connectedCallback() {
    const button = document.createElement('button');
    button.type = this.getAttribute('type') ?? 'button';
    button.className = `ui-button ui-button--${this.getAttribute('variant') ?? 'primary'}`;
    button.disabled = this.hasAttribute('disabled');
    const slot = document.createElement('slot');
    button.append(slot);
    button.addEventListener('click', (event) => this.emit('ui-click', event));
    this.replaceChildren(button);
  }
}

if (!customElements.get('ui-button')) customElements.define('ui-button', UiButton);
