export function createNotesApi(api) {
  return {
    list(params = {}) {
      const query = new URLSearchParams(params).toString();
      return api.request(`/api/notes${query ? `?${query}` : ''}`);
    },
    create(note) { return api.request('/api/notes', { method: 'POST', body: JSON.stringify(note) }); },
    update(id, note) { return api.request(`/api/notes/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(note) }); },
    remove(id) { return api.request(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' }); },
  };
}
