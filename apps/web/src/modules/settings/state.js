/**
 * settings 模块 state —— 私有状态切片（只能读写 store.settings）。
 */
export const SETTINGS_SLICE = 'settings';

export function registerSettingsState(store) {
  return store.registerSlice(SETTINGS_SLICE, {
    all: {}, // key -> { value, isEncrypted, updatedAt }
    loading: false,
    error: null,
  });
}
