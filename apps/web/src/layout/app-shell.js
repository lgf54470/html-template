import { BaseComponent } from '../core/component/base-component.js';

export class AppShell extends BaseComponent {
  constructor() { super('app-shell'); }
  connectedCallback() {
    this.innerHTML = `
      <div class="app-shell">
        <aside class="app-shell__sidebar" data-open="false"></aside>
        <div class="app-shell__backdrop" hidden></div>
        <header class="app-shell__header"></header>
        <main-slot class="app-shell__main" tabindex="-1"></main-slot>
      </div>`;
    this.querySelector('.app-shell__backdrop').addEventListener('click', () => this.closeSidebar());
  }
  get sidebar() { return this.querySelector('.app-shell__sidebar'); }
  get header() { return this.querySelector('.app-shell__header'); }
  get main() { return this.querySelector('.app-shell__main'); }
  get backdrop() { return this.querySelector('.app-shell__backdrop'); }
  openSidebar() { this.sidebar.dataset.open = 'true'; this.backdrop.hidden = false; }
  closeSidebar() { this.sidebar.dataset.open = 'false'; this.backdrop.hidden = true; }
}

if (!customElements.get('app-shell')) customElements.define('app-shell', AppShell);
