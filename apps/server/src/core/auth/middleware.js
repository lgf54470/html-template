/**
 * core/auth/middleware.js —— X-Auth-Password 全局鉴权中间件（ARCHITECTURE.md § 6.4）。
 *
 * 除白名单路径（登录、健康检查、公开设置）外，所有请求必须携带有效会话令牌。
 * 校验失败返回 401 AUTH_UNAUTHORIZED；校验成功把 payload 写入 c.set('session')。
 */

import { fail } from '../http/response.js';

/**
 * @param {{ verifyToken: (token: string) => Promise<object|null>; localizeError: (code: string, locale: string) => string; resolveLocale: (c: object) => string; exemptPaths?: string[] }} deps
 */
export function createAuthMiddleware({ verifyToken, localizeError, resolveLocale, exemptPaths = [] }) {
  return async (c, next) => {
    const path = new URL(c.req.url).pathname;
    const isExempt = exemptPaths.some((p) => path === p || path.startsWith(`${p}/`));
    if (isExempt) return next();

    const header = c.req.header('x-auth-password');
    const session = header ? await verifyToken(header) : null;
    if (!session) {
      const traceId = c.get('traceId');
      return fail(c, 401, 'AUTH_UNAUTHORIZED', localizeError('AUTH_UNAUTHORIZED', resolveLocale(c)), traceId);
    }
    c.set('session', session);
    return next();
  };
}
