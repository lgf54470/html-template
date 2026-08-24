/**
 * API Client — the ONLY place allowed to call fetch (ARCHITECTURE.md § 5.7).
 *
 * Responsibilities:
 * - Inject X-Auth-Password header
 * - Generate/forward X-Trace-Id
 * - Normalize errors into { code, message, traceId }
 * - Broadcast auth:session-expired on 401
 */

import { emit } from '../event-bus/index.js';
import { createLogger } from '../logger/index.js';

const log = createLogger({ app: 'web', module: 'api-client' });

const API_BASE = window.__API_BASE__ || '/api';

/**
 * Get the current session token from storage.
 */
function getToken() {
  const raw = sessionStorage.getItem('session:token') || localStorage.getItem('session:token');
  // Basic structural validation to reject obviously malformed tokens
  // (a JWT must have 3 dot-separated base64url segments)
  if (raw && !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(raw)) {
    return null;
  }
  return raw;
}

/**
 * Clear the session token from all storage locations.
 * Per AGENTS.md § 9: 会话令牌只能通过 core/api-client 读写。
 */
export function clearSession() {
  sessionStorage.removeItem('session:token');
  localStorage.removeItem('session:token');
}

/**
 * Make an API request.
 * @param {string} path e.g. '/notes'
 * @param {object} [options] fetch options
 * @returns {Promise<any>} Response data (parsed { ok, data } contract)
 */
export async function apiRequest(path, options = {}) {
  const token = getToken();
  const traceId = crypto.randomUUID();

  const headers = {
    'Content-Type': 'application/json',
    'X-Trace-Id': traceId,
    ...(token ? { 'X-Auth-Password': token } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (err) {
    log.error('network error', err, { path, traceId });
    throw { code: 'NETWORK_ERROR', message: 'Network error', traceId };
  }

  const body = await response.json().catch(() => ({ ok: false, error: { code: 'INVALID_RESPONSE', message: 'Invalid response' } }));

  if (response.status === 401) {
    emit('auth:session-expired', {});
  }

  if (!response.ok || body.ok === false) {
    const error = body.error || { code: `HTTP_${response.status}`, message: 'Request failed' };
    log.warn('api error', { path, status: response.status, code: error.code, traceId });
    throw { ...error, status: response.status, traceId };
  }

  return body.data;
}