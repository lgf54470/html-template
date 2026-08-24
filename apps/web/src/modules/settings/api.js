export function createSettingsApi(api) {
  return {
    getDisplay: () => api.request('/api/settings/display'),
    updateDisplay: (settings) => api.request('/api/settings/display', { method: 'PUT', body: JSON.stringify(settings) }),
  };
}
