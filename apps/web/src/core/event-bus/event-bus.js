export function createEventBus() {
  const listeners = new Map();
  return {
    on(event, listener) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(listener);
      return () => listeners.get(event)?.delete(listener);
    },
    emit(event, detail) {
      listeners.get(event)?.forEach((listener) => listener(detail));
    },
    clear() {
      listeners.clear();
    },
  };
}
