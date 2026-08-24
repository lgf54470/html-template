import { BaseComponent } from '../../../core/component/base-component.js';

export class UiCard extends BaseComponent {
  constructor() { super('ui-card'); }
  connectedCallback() {
    this.classList.add('card');
  }
}

if (!customElements.get('ui-card')) customElements.define('ui-card', UiCard);
