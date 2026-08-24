/**
 * Notes module state slice.
 * Registered into the global store on mount.
 *
 * @param {import('../../../core/state/index.js').Store} store
 */
export function registerModuleState(store) {
  store.registerSlice('notes', {
    loading: false,
    items: [],
    nextCursor: null,
    hasMore: true,
    activeEditor: null,
  });
}