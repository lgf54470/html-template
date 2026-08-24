/** @typedef {{ ok: true, data: unknown }} ApiSuccess */
/** @typedef {{ code: string, message: string, traceId: string }} ApiErrorDetail */
/** @typedef {{ ok: false, error: ApiErrorDetail }} ApiFailure */
/** @typedef {ApiSuccess|ApiFailure} ApiResponse */

export {};
