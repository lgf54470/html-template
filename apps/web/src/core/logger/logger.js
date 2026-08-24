const LEVELS = Object.freeze({ trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 });

function configuredLevel() {
  const level = globalThis.__APP_CONFIG__?.logLevel ?? 'info';
  return LEVELS[level] ? LEVELS[level] : LEVELS.info;
}

function redact(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(redact);
  return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    const sensitive = /password|token|secret|key|credential/i.test(key);
    return [key, sensitive ? '[REDACTED]' : redact(item)];
  }));
}

export function createLogger({ app = 'web', module = 'core' } = {}) {
  function write(level, message, details) {
    if (LEVELS[level] < configuredLevel()) return;
    const payload = details instanceof Error
      ? { error: details.message, stack: details.stack }
      : redact(details);
    const prefix = `[${app}] [${module}]`;
    const method = level === 'debug' || level === 'trace' ? 'debug' : level;
    const writer = globalThis.console?.[method] ?? globalThis.console?.log;
    writer?.(prefix, message, payload ?? '');
  }
  return Object.fromEntries(Object.keys(LEVELS).map((level) => [
    level,
    (message, details) => write(level, message, details),
  ]));
}
