/**
 * BaseComponent — base class for all UI components.
 *
 * Extends HTMLElement with a common lifecycle, context access,
 * and lightweight style isolation via data-component attributes (ADR-0004).
 */

import { createLogger } from '../logger/index.js';

const log = createLogger({ app: 'web', module: 'component' });

export class BaseComponent extends HTMLElement {
  /** Component name, used for data-component attribute. */
  static componentName = 'base';

  #cleanupFns = [];

  constructor() {
    super();
  }

  connectedCallback() {
    this.setAttribute('data-component', this.constructor.componentName);
    this.render();
    this.mounted?.();
  }

  disconnectedCallback() {
    this.unmounted?.();
    for (const fn of this.#cleanupFns) {
      try { fn(); } catch (err) { log.error('cleanup fn threw', err); }
    }
    this.#cleanupFns = [];
  }

  /**
   * Override to render DOM content.
   */
  render() {}

  /**
   * Optional lifecycle hook called after render.
   */
  mounted() {}

  /**
   * Optional lifecycle hook called before removal.
   */
  unmounted() {}

  /**
   * Register a cleanup function to run on unmount.
   */
  onCleanup(fn) {
    this.#cleanupFns.push(fn);
  }

  /**
   * Query within this component's subtree.
   */
  q(selector) {
    return this.querySelector(selector);
  }

  qa(selector) {
    return [...this.querySelectorAll(selector)];
  }

  /**
   * Dispatch a custom event from this component.
   */
  emitEvent(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  /**
   * Get/set the shared application context (injected at mount).
   */
  get ctx() {
    return this._ctx || window.__appCtx || {};
  }
  set ctx(val) {
    this._ctx = val;
  }
}