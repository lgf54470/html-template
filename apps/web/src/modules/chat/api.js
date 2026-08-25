/**
 * chat 模块 api —— 本模块对外数据请求的唯一出口（经 core/api-client）。
 */
export function createChatApi(apiClient) {
  return {
    listConversations() {
      return apiClient.get('/api/chat/conversations');
    },

    createConversation(title) {
      return apiClient.post('/api/chat/conversations', { title });
    },

    getConversation(id) {
      return apiClient.get(`/api/chat/conversations/${encodeURIComponent(id)}`);
    },

    deleteConversation(id) {
      return apiClient.del(`/api/chat/conversations/${encodeURIComponent(id)}`);
    },

    sendMessage(id, content) {
      return apiClient.post(`/api/chat/conversations/${encodeURIComponent(id)}/messages`, { content });
    },
  };
}
