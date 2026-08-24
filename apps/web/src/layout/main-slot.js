import { BaseComponent } from '../core/component/base-component.js';

export class MainSlot extends BaseComponent {
  get outlet() { return this; }
}

if (!customElements.get('main-slot')) customElements.define('main-slot', MainSlot);
