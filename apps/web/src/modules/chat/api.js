import { apiRequest } from '../../core/api-client/index.js';

export async function fetchConversations() {
  return apiRequest('/chat');
}