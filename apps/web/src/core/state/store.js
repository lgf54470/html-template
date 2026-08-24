export function createStore() {
  const slices = new Map();
  const subscriptions = new Map();
  const store = {};

  function notify(name, proxy) {
    subscriptions.get(name)?.forEach((listener) => listener(proxy));
  }

  function registerSlice(name, initialState = {}) {
    if (slices.has(name)) throw new Error(`Store slice already registered: ${name}`);
    const seen = new WeakMap();
    let root;
    const wrap = (value) => {
      if (!value || typeof value !== 'object') return value;
      if (seen.has(value)) return seen.get(value);
      const proxy = new Proxy(value, {
        get(target, property) { return wrap(Reflect.get(target, property)); },
        set(target, property, next) {
          const changed = target[property] !== next;
          Reflect.set(target, property, next);
          if (changed) notify(name, root);
          return true;
        },
        deleteProperty(target, property) {
          const existed = property in target;
          const result = Reflect.deleteProperty(target, property);
          if (existed) notify(name, root);
          return result;
        },
      });
      seen.set(value, proxy);
      return proxy;
    };
    root = wrap({ ...initialState });
    slices.set(name, root);
    store[name] = root;
    return root;
  }

  function subscribe(name, listener) {
    if (!subscriptions.has(name)) subscriptions.set(name, new Set());
    subscriptions.get(name).add(listener);
    return () => subscriptions.get(name)?.delete(listener);
  }

  return { store, registerSlice, subscribe };
}
