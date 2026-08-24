import { BaseComponent } from '../../../core/component/base-component.js';

export class UiToast extends BaseComponent {
  show(message, duration = 3000) {
    this.textContent = message;
    this.hidden = false;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { this.hidden = true; }, duration);
  }
}

export function createToastHost() {
  const element = document.createElement('ui-toast');
  element.hidden = true;
  return { element, show: (message, duration) => element.show(message, duration) };
}

if (!customElements.get('ui-toast')) customElements.define('ui-toast', UiToast);
