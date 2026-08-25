/**
 * dashboard 模块 api —— 本模块对外数据请求的唯一出口（经 core/api-client）。
 */
export function createDashboardApi(apiClient) {
  return {
    fetchOverview() {
      return apiClient.get('/api/dashboard/overview');
    },
  };
}
