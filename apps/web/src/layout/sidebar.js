import { BaseComponent } from '../core/component/base-component.js';

export class AppSidebar extends BaseComponent {
  render() {
    const modules = this.context?.modules ?? [];
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', this.context?.navigationLabel ?? 'Main navigation');
    const list = document.createElement('ul');
    modules.forEach((module) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = module.children[0].path;
      link.dataset.path = module.children[0].path;
      const icon = document.createElement('span');
      icon.className = 'sidebar__icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = module.icon ?? '•';
      const label = document.createElement('span');
      label.className = 'sidebar__label';
      label.textContent = module.label;
      link.append(icon, label);
      link.addEventListener('click', (event) => {
        event.preventDefault();
        this.context.router.navigate(link.dataset.path);
        this.context.close?.();
      });
      item.append(link);
      list.append(item);
    });
    nav.append(list);
    this.replaceChildren(nav);
  }
}

if (!customElements.get('app-sidebar')) customElements.define('app-sidebar', AppSidebar);
