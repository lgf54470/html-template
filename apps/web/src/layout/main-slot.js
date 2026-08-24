/**
 * MainSlot — the ONLY area where modules render content.
 */

import { BaseComponent } from '../core/component/index.js';
import { createLogger } from '../core/logger/index.js';

const log = createLogger({ app: 'web', module: 'main-slot' });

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
    // PERF-004: Skip if the same module is already mounted
    const targetId = moduleConfig.id;
    if (this.#currentModule === targetId) return;

    // Unmount previous module
    if (this.#currentUnmount) {
      try { this.#currentUnmount(); } catch (err) { /* ignore */ }
      this.#currentUnmount = null;
    }

    this.#currentModule = targetId;
    this.textContent = '';
    const loader = document.createElement('div');
    Object.assign(loader.style, {
      textAlign: 'center',
      padding: 'var(--space-16)',
      color: 'hsl(var(--color-muted-foreground))'
    });
    loader.textContent = 'Loading...';
    this.appendChild(loader);

    try {
      const mod = await moduleConfig.mount();
      this.innerHTML = '';
      await mod.mount(this, ctx);
      this.#currentUnmount = mod.unmount;
    } catch (err) {
      this.#currentModule = null;
      this.textContent = '';
      const errorEl = document.createElement('div');
      Object.assign(errorEl.style, {
        textAlign: 'center',
        padding: 'var(--space-16)',
        color: 'hsl(var(--color-destructive))'
      });
      errorEl.textContent = 'Failed to load module';
      this.appendChild(errorEl);
      log.error('module mount failed', err);
    }
  }
}

if (!customElements.get('main-slot')) {
  customElements.define('main-slot', MainSlot);
}