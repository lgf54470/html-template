/**
 * dashboard 模块 state —— 私有状态切片（只能读写 store.dashboard）。
 */
export const DASHBOARD_SLICE = 'dashboard';

export function registerDashboardState(store) {
  return store.registerSlice(DASHBOARD_SLICE, {
    overview: null,
    loading: false,
    error: null,
  });
}
