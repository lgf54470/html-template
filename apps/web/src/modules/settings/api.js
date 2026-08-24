import { apiRequest } from '../../core/api-client/index.js';

export async function fetchSettings(domain) {
  const params = domain ? `?domain=${encodeURIComponent(domain)}` : '';
  return apiRequest(`/settings${params}`);
}

export async function saveSetting(key, value, isEncrypted = false) {
  return apiRequest(`/settings/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: JSON.stringify({ value, isEncrypted }),
  });
}