import { ERROR_CODES, ERROR_STATUS } from '../../../../../packages/contracts/error-codes.js';

export class AppError extends Error {
  constructor(code, message, { status, details, cause } = {}) {
    super(message, { cause });
    this.name = 'AppError';
    this.code = code;
    this.status = status ?? ERROR_STATUS[code] ?? 500;
    this.details = details;
    this.expose = this.status < 500;
  }
}

export function badRequest(message = 'Invalid request', details) {
  return new AppError(ERROR_CODES.BAD_REQUEST, message, { status: 400, details });
}

export function unauthorized(message = 'Authentication required') {
  return new AppError(ERROR_CODES.UNAUTHORIZED, message, { status: 401 });
}

export function notFound(message = 'Resource not found') {
  return new AppError(ERROR_CODES.NOT_FOUND, message, { status: 404 });
}

export function rateLimited(retryAfterMs = 1_000) {
  return new AppError(ERROR_CODES.RATE_LIMITED, 'Too many attempts, try again later', {
    status: 429,
    details: { retryAfterMs },
  });
}

export const newRateLimitError = rateLimited;

export function configurationError(message = 'Server configuration is invalid', cause) {
  return new AppError(ERROR_CODES.CONFIGURATION_ERROR, message, { status: 500, cause });
}

export function internalError(message = 'Internal server error', cause) {
  return new AppError(ERROR_CODES.INTERNAL_ERROR, message, { status: 500, cause });
}
