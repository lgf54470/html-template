import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';
import { configurationError, newRateLimitError, AppError } from '../../core/http/errors.js';
import { errorMessage } from '../../core/i18n/errors.js';
import { verifyPassword } from '../../core/auth/password.js';
import { issueToken, SESSION_DURATIONS, UNTIL_BROWSER_CLOSE } from '../../core/auth/token.js';
import { createAuthRepository } from './repository.js';

export const ALLOWED_DURATIONS = Object.freeze([...Object.keys(SESSION_DURATIONS), UNTIL_BROWSER_CLOSE]);

export function createAuthService({ limiter, logger, repository = createAuthRepository() }) {
  return {
    async login({ password, duration, clientKey, env, traceId, locale = 'zh-CN' }) {
      const rate = limiter.check(clientKey);
      if (!rate.allowed) throw newRateLimitError(rate.retryAfterMs);
      if (typeof password !== 'string' || !password || !ALLOWED_DURATIONS.includes(duration)) {
        limiter.fail(clientKey);
        throw new AppError(ERROR_CODES.AUTH_INVALID_CREDENTIALS, errorMessage(ERROR_CODES.AUTH_INVALID_CREDENTIALS, locale), { status: 401 });
      }
      const { passwordHash, tokenSecret } = repository.readSecrets(env);
      if (!passwordHash || !tokenSecret) throw configurationError('Authentication secrets are not configured');
      const valid = await verifyPassword(password, passwordHash);
      if (!valid) {
        const result = limiter.fail(clientKey);
        logger.warn('authentication failed', { traceId, clientKey, locked: result.locked });
        throw new AppError(ERROR_CODES.AUTH_INVALID_CREDENTIALS, errorMessage(ERROR_CODES.AUTH_INVALID_CREDENTIALS, locale), { status: 401 });
      }
      limiter.success(clientKey);
      const session = await issueToken({ secret: tokenSecret, duration });
      logger.info('authentication succeeded', { traceId, duration });
      return session;
    },
  };
}
