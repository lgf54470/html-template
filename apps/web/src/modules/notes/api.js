import { apiRequest } from '../../core/api-client/index.js';

export async function fetchNotes(cursor) {
  const params = cursor ? `?cursor=${encodeURIComponent(cursor)}` : '';
  return apiRequest(`/notes${params}`);
}

export async function createNote(data) {
  return apiRequest('/notes', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}