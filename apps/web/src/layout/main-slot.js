/**
 * MainSlot — the ONLY area where modules render content.
 */

import { BaseComponent } from '../core/component/index.js';

export class MainSlot extends BaseComponent {
  static componentName = 'main-slot';

  #currentModule = null;
  #currentUnmount = null;

  render() {
    this.className = 'app-shell__main';
    Object.assign(this.style, {
      overflowY: 'auto',
      padding: 'var(--space-6)',
    });
  }

  /**
   * Mount a module into the main slot.
   * @param {{ mount: () => Promise<{ mount: Function, unmount: Function }> }} moduleConfig
   * @param {object} ctx Context to pass to the module
   */
  async mountModule(moduleConfig, ctx) {
    // Unmount previous module
    if (this.#currentUnmount) {
      try { this.#currentUnmount(); } catch (err) { /* ignore */ }
      this.#currentUnmount = null;
    }

    this.innerHTML = '<div style="text-align:center;padding:var(--space-16);color:hsl(var(--color-muted-foreground))">Loading...</div>';

    try {
      const mod = await moduleConfig.mount();
      this.innerHTML = '';
      await mod.mount(this, ctx);
      this.#currentUnmount = mod.unmount;
    } catch (err) {
      this.innerHTML = `<div style="text-align:center;padding:var(--space-16);color:hsl(var(--color-destructive))">Failed to load module</div>`;
      console.error('Failed to mount module:', err);
    }
  }
}

if (!customElements.get('main-slot')) {
  customElements.define('main-slot', MainSlot);
}