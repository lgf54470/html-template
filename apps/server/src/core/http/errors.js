/**
 * core/http/errors.js —— 业务错误类型。
 *
 * 约定（ARCHITECTURE.md § 6.7）：
 *   失败响应统一为 { ok: false, error: { code, message, traceId } }
 * code 取自 packages/contracts/error-codes.js；message 由 core/i18n 按请求语言本地化。
 */

export class AppError extends Error {
  /**
   * @param {string} code 错误码（见 contracts/error-codes.js）
   * @param {{ status?: number; details?: unknown }} [opts]
   */
  constructor(code, { status = 400, details } = {}) {
    super(code);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

/** 便捷工厂：参数校验失败（400）。 */
export function validationError(details) {
  return new AppError('VALIDATION_ERROR', { status: 400, details });
}

/** 便捷工厂：资源不存在（404）。 */
export function notFoundError(code = 'NOT_FOUND') {
  return new AppError(code, { status: 404 });
}
