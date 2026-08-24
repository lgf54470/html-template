/**
 * Settings module state slice.
 * Registered into the global store on mount.
 *
 * @param {import('../../../core/state/index.js').Store} store
 */
export function registerModuleState(store) {
  store.registerSlice('settings', {
    loading: false,
    dirty: false,
    display: {
      locale: 'zh-CN',
      theme: 'system',
    },
  });
}