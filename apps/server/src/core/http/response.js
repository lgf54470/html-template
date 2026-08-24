export function success(c, data, status = 200) {
  return c.json({ ok: true, data }, status);
}

export function failure(c, error, traceId, message = error.message) {
  return c.json({
    ok: false,
    error: {
      code: error.code ?? 'INTERNAL_ERROR',
      message,
      traceId,
    },
  }, error.status ?? 500);
}
