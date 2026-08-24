export function registerNotesState(storeApi) {
  return storeApi.store.notes ?? storeApi.registerSlice('notes', {
    items: [],
    loading: false,
    nextCursor: null,
    error: null,
  });
}
