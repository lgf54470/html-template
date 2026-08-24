/**
 * Auth module state slice.
 * Registered into the global store on mount.
 *
 * @param {import('../../../core/state/index.js').Store} store
 */
export function registerModuleState(store) {
  store.registerSlice('auth', {
    loading: false,
    error: null,
    lastAttempt: null,
  });
}