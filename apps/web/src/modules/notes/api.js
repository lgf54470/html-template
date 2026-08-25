/**
 * notes 模块 api —— 本模块对外数据请求的唯一出口（经 core/api-client）。
 */
export function createNotesApi(apiClient) {
  return {
    // ---------- 笔记 ----------

    listNotes({ cursor = null, limit = 20, tagId = null } = {}) {
      const params = new URLSearchParams({ limit: String(limit) });
      if (cursor) params.set('cursor', cursor);
      if (tagId) params.set('tag_id', tagId);
      return apiClient.get(`/api/notes?${params.toString()}`);
    },

    getNote(id) {
      return apiClient.get(`/api/notes/${encodeURIComponent(id)}`);
    },

    createNote({ title, content = '', tagIds = [] }) {
      return apiClient.post('/api/notes', { title, content, tagIds });
    },

    updateNote(id, { title, content, tagIds }) {
      return apiClient.put(`/api/notes/${encodeURIComponent(id)}`, { title, content, tagIds });
    },

    deleteNote(id) {
      return apiClient.del(`/api/notes/${encodeURIComponent(id)}`);
    },

    // ---------- 标签 ----------

    listTags({ cursor = null, limit = 100 } = {}) {
      const params = new URLSearchParams({ limit: String(limit) });
      if (cursor) params.set('cursor', cursor);
      return apiClient.get(`/api/notes/tags?${params.toString()}`);
    },

    createTag(name) {
      return apiClient.post('/api/notes/tags', { name });
    },

    updateTag(id, name) {
      return apiClient.put(`/api/notes/tags/${encodeURIComponent(id)}`, { name });
    },

    deleteTag(id) {
      return apiClient.del(`/api/notes/tags/${encodeURIComponent(id)}`);
    },
  };
}
