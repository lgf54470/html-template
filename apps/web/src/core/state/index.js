/**
 * Reactive Store — Proxy-based pub-sub state management (ARCHITECTURE.md § 5.4).
 *
 * Usage:
 *   store.registerSlice('notes', { items: [], loading: false });
 *   store.notes.loading = true; // triggers subscribers
 *   store.subscribe('notes', (state) => { ... });
 */

import { createLogger } from '../logger/index.js';

const log = createLogger({ app: 'web', module: 'state' });

class Store {
  #slices = {};
  #subscribers = new Map(); // sliceName -> Set<callback>

  /**
   * Register a state slice for a module.
   * @param {string} name Slice name (module id)
   * @param {object} initialState
   * @returns {object} Proxy for the slice
   */
  registerSlice(name, initialState = {}) {
    if (this.#slices[name]) {
      log.warn('slice already registered, overwriting', { slice: name });
    }
    const raw = { ...initialState };
    this.#slices[name] = raw;

    const notify = () => {
      const subs = this.#subscribers.get(name);
      if (subs) {
        for (const cb of subs) {
          try { cb(raw); } catch (err) { log.error('subscriber threw', err, { slice: name }); }
        }
      }
    };

    const proxy = new Proxy(raw, {
      set(target, prop, value) {
        target[prop] = value;
        notify();
        return true;
      },
      deleteProperty(target, prop) {
        delete target[prop];
        notify();
        return true;
      },
    });

    this[name] = proxy;
    return proxy;
  }

  /**
   * Subscribe to changes on a slice.
   * @param {string} name
   * @param {(state: object) => void} callback
   * @returns {() => void} Unsubscribe function
   */
  subscribe(name, callback) {
    if (!this.#subscribers.has(name)) {
      this.#subscribers.set(name, new Set());
    }
    this.#subscribers.get(name).add(callback);
    return () => this.#subscribers.get(name)?.delete(callback);
  }

  /**
   * Get the raw (non-proxy) state of a slice.
   */
  getState(name) {
    return this.#slices[name];
  }
}

export const store = new Store();