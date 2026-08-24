/**
 * Event Bus — one of three legal cross-module communication channels.
 * Namespaced events: notes:created, auth:session-expired, i18n:locale-changed.
 */

import { createLogger } from '../logger/index.js';

const log = createLogger({ app: 'web', module: 'event-bus' });

const listeners = new Map(); // event -> Set<callback>

/**
 * Subscribe to an event.
 * @param {string} event e.g. 'notes:created'
 * @param {(payload: any) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export function on(event, callback) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(callback);
  return () => listeners.get(event)?.delete(callback);
}

/**
 * Publish an event to all subscribers.
 * @param {string} event
 * @param {*} payload
 */
export function emit(event, payload) {
  const subs = listeners.get(event);
  if (!subs) return;
  // PERF-012: forEach without spread to avoid unnecessary Set shallow-copy.
  // Safe because we catch individual errors; listeners removing themselves
  // during iteration is acceptable (iteration order is insertion order).
  subs.forEach((cb) => {
    try { cb(payload); }
    catch (err) { log.error('event listener threw', err, { event }); }
  });
}

/**
 * Remove all listeners for an event (used by module unmount).
 */
export function clearEvent(event) {
  listeners.delete(event);
}