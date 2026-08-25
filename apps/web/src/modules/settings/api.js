/**
 * settings 模块 api —— 本模块对外数据请求的唯一出口（经 core/api-client）。
 */
export function createSettingsApi(apiClient) {
  return {
    getAllSettings() {
      return apiClient.get('/api/settings');
    },

    getSetting(key) {
      return apiClient.get(`/api/settings/${encodeURIComponent(key)}`);
    },

    setSetting(key, value) {
      return apiClient.put(`/api/settings/${encodeURIComponent(key)}`, { value });
    },

    getPublicSettings() {
      return apiClient.get('/api/settings/public');
    },
  };
}
