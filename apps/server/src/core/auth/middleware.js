/**
 * X-Auth-Password middleware for Hono.
 * Validates session tokens on all routes except login and health.
 */

import { verifyToken } from './token.js';
import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';

/**
 * Create Hono middleware that validates X-Auth-Password header.
 * @param {CryptoKey} hmacKey
 * @returns {Function} Hono middleware
 */
export function authMiddleware(hmacKey) {
  return async (c, next) => {
    const token = c.req.header('X-Auth-Password');
    if (!token) {
      return c.json({
        ok: false,
        error: { code: ERROR_CODES.AUTH_REQUIRED, message: 'Authentication required' },
      }, 401);
    }

    const payload = await verifyToken(token, hmacKey);
    if (!payload) {
      return c.json({
        ok: false,
        error: { code: ERROR_CODES.AUTH_TOKEN_INVALID, message: 'Invalid or expired token' },
      }, 401);
    }

    c.set('session', payload);
    await next();
  };
}