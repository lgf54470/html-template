import { BaseComponent } from '../core/component/base-component.js';

export class AppHeader extends BaseComponent {
  render() {
    const header = document.createElement('div');
    header.className = 'header';
    const menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'header__menu';
    menu.setAttribute('aria-label', this.context?.menuLabel ?? 'Toggle navigation');
    menu.textContent = '☰';
    menu.addEventListener('click', () => this.context.toggle?.());
    const title = document.createElement('h1');
    title.textContent = this.context?.title ?? 'Freebuff Luna';
    const status = document.createElement('span');
    status.className = 'header__status';
    status.textContent = this.context?.status ?? 'Ready';
    const logout = document.createElement('button');
    logout.type = 'button';
    logout.className = 'button button--secondary header__logout';
    logout.textContent = this.context?.logoutLabel ?? 'Log out';
    logout.addEventListener('click', () => this.context.onLogout?.());
    header.append(menu, title, status, logout);
    this.replaceChildren(header);
  }
}

if (!customElements.get('app-header')) customElements.define('app-header', AppHeader);
