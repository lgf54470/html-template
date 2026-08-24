import { createLogger } from '../logger/logger.js';

const TOKEN_KEY = 'freebuff.auth.token';
const log = createLogger({ app: 'web', module: 'api-client' });

function readToken() {
  return globalThis.sessionStorage?.getItem(TOKEN_KEY) || globalThis.localStorage?.getItem(TOKEN_KEY);
}

export function saveToken(token, persistent = true) {
  const storage = persistent ? globalThis.localStorage : globalThis.sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  (persistent ? globalThis.sessionStorage : globalThis.localStorage).removeItem(TOKEN_KEY);
}

export function clearToken() {
  globalThis.localStorage?.removeItem(TOKEN_KEY);
  globalThis.sessionStorage?.removeItem(TOKEN_KEY);
}

export function createApiClient({ eventBus, baseUrl = globalThis.__APP_CONFIG__?.apiBaseUrl ?? '' } = {}) {
  async function call(path, options = {}) {
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    const traceId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    headers.set('X-Trace-Id', traceId);
    if (options.authenticated !== false) {
      const token = readToken();
      if (token) headers.set('X-Auth-Password', token);
    }
    if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
    const body = await response.json().catch(() => ({}));
    if (response.status === 401 && options.emitSessionExpired !== false) {
      clearToken();
      eventBus?.emit('auth:session-expired');
    }
    if (!response.ok || body.ok === false) {
      const detail = body.error ?? { code: 'HTTP_ERROR', message: response.statusText, traceId };
      log.warn('API request failed', { path, code: detail.code, traceId: detail.traceId ?? traceId });
      throw Object.assign(new Error(detail.message), detail);
    }
    return body.data;
  }

  return {
    request: call,
    getToken: readToken,
    clearToken,
    async login(password, duration) {
      const result = await call('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ password, duration }),
        authenticated: false,
        emitSessionExpired: false,
      });
      saveToken(result.token, duration !== 'until-browser-close');
      return result;
    },
  };
}

export { readToken };
