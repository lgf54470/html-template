/**
 * Chat module state slice.
 * Registered into the global store on mount.
 *
 * @param {import('../../../core/state/index.js').Store} store
 */
export function registerModuleState(store) {
  store.registerSlice('chat', {
    loading: false,
    conversations: [],
    activeConversation: null,
    messages: [],
    sending: false,
  });
}