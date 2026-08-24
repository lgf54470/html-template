/**
 * Auth API — login request.
 */

import { apiRequest } from '../../core/api-client/index.js';

export async function loginApi(password, duration) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password, duration }),
  });
}