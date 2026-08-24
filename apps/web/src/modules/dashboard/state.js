/**
 * Dashboard module state slice.
 * Registered into the global store on mount.
 *
 * @param {import('../../../core/state/index.js').Store} store
 */
export function registerModuleState(store) {
  store.registerSlice('dashboard', {
    loading: false,
    stats: {
      notes: 0,
      chats: 0,
    },
  });
}