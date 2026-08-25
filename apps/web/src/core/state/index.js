/**
 * core/state —— 自研响应式 Store（ARCHITECTURE.md § 5.4）。
 *
 * Proxy + 发布订阅，按模块命名空间切片：
 *   store.registerSlice('notes', { items: [], loading: false });
 *   store.notes.loading = true;            // 触发响应
 *   store.setSlice('notes', { items });    // 批量更新
 *   store.subscribe('notes', (state) => …);
 *
 * 边界约束：模块只能 registerSlice 自己的 id；跨模块切片访问会被 lint 拦截。
 */

export function createStore() {
  const slices = new Map(); // name -> raw state
  const proxies = new Map(); // name -> proxy
  const listeners = new Map(); // name -> Set<fn>

  function emit(name) {
    const set = listeners.get(name);
    if (!set) return;
    const state = proxies.get(name);
    for (const fn of [...set]) fn(state);
  }

  function makeProxy(name, raw) {
    return new Proxy(raw, {
      set(target, prop, value) {
        target[prop] = value;
        emit(name);
        return true;
      },
      get(target, prop) {
        return Reflect.get(target, prop);
      },
    });
  }

  return {
    /** 注册切片（重复注册返回既有切片）。 */
    registerSlice(name, initialState = {}) {
      if (!slices.has(name)) {
        const raw = { ...initialState };
        slices.set(name, raw);
        proxies.set(name, makeProxy(name, raw));
      }
      return proxies.get(name);
    },

    /** 获取切片代理（未注册时抛错，避免静默跨模块访问）。 */
    getSlice(name) {
      if (!proxies.has(name)) throw new Error(`store slice "${name}" is not registered`);
      return proxies.get(name);
    },

    /** 批量更新切片（浅合并）并广播。 */
    setSlice(name, patch) {
      const raw = slices.get(name);
      if (!raw) throw new Error(`store slice "${name}" is not registered`);
      Object.assign(raw, patch);
      emit(name);
    },

    /** 订阅切片变化，返回取消订阅函数。 */
    subscribe(name, fn) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(fn);
      return () => listeners.get(name)?.delete(fn);
    },

    /** 重置切片为初始值。 */
    reset(name) {
      const raw = slices.get(name);
      if (raw) {
        for (const key of Object.keys(raw)) delete raw[key];
        emit(name);
      }
    },

    /** 代理访问 store.<name> 直接取切片。 */
    proxy: new Proxy({}, {
      get: (_, name) => {
        if (typeof name === 'string' && proxies.has(name)) return proxies.get(name);
        return undefined;
      },
    }),
  };
}
