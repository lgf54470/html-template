import { BaseComponent } from '../../../core/component/base-component.js';

export class SegmentedControl extends BaseComponent {
  connectedCallback() {
    const options = JSON.parse(this.getAttribute('options') ?? '[]');
    const selected = this.getAttribute('value') ?? options[0]?.value;
    this.replaceChildren(...options.map((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option.label;
      button.dataset.value = option.value;
      button.className = option.value === selected ? 'segmented__item is-selected' : 'segmented__item';
      button.addEventListener('click', () => {
        this.querySelectorAll('button').forEach((item) => item.classList.toggle('is-selected', item === button));
        this.setAttribute('value', option.value);
        this.emit('segment-change', option.value);
      });
      return button;
    }));
  }
}

if (!customElements.get('segmented-control')) customElements.define('segmented-control', SegmentedControl);
