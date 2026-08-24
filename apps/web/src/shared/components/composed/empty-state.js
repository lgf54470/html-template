import { BaseComponent } from '../../../core/component/base-component.js';

export class EmptyState extends BaseComponent {
  connectedCallback() {
    const section = document.createElement('section');
    section.className = 'empty-state';
    const title = document.createElement('strong');
    title.textContent = this.getAttribute('title') ?? 'No data';
    const description = document.createElement('p');
    description.textContent = this.getAttribute('description') ?? '';
    section.append(title, description);
    this.replaceChildren(section);
  }
}

if (!customElements.get('empty-state')) customElements.define('empty-state', EmptyState);
