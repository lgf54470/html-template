import { unauthorized, configurationError } from '../http/errors.js';
import { verifyToken } from './token.js';

export function authMiddleware({ secret }) {
  return async (c, next) => {
    if (!secret) throw configurationError('AUTH_TOKEN_SECRET is not configured');
    const token = c.req.header('X-Auth-Password');
    const session = await verifyToken(token, { secret });
    if (!session) throw unauthorized('Authentication required');
    c.set('session', session);
    await next();
  };
}

