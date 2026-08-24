const LEVELS = Object.freeze({ trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 });

function envLevel() {
  const level = globalThis.process?.env?.LOG_LEVEL ?? 'info';
  return LEVELS[level] ? level : 'info';
}

function redact(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(redact);
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    key,
    /password|token|secret|api.?key|credential/i.test(key) ? '[REDACTED]' : redact(item),
  ]));
}

function sourceLocation() {
  const stack = new Error().stack?.split('\n').slice(1) ?? [];
  const frame = stack.find((line) => !line.includes('/core/logger/')) ?? '';
  const match = frame.match(/(?:at\s+([^ (]+)\s+\()?(.+?):(\d+):(\d+)\)?$/);
  return match
    ? { functionName: match[1] ?? '<anonymous>', file: match[2].split('/').pop(), line: match[3], column: match[4] }
    : { functionName: '<unknown>', file: '<unknown>', line: '?', column: '?' };
}

function serialize(details) {
  if (details === undefined) return '';
  if (details instanceof Error) return ` ${JSON.stringify(redact({ message: details.message, stack: details.stack }))}`;
  return ` ${JSON.stringify(redact(details))}`;
}

export function createLogger({ app = 'server', module = 'core', level = envLevel() } = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info;
  function write(kind, message, first, second) {
    if (LEVELS[kind] < threshold) return;
    const location = sourceLocation();
    const timestamp = new Date().toISOString();
    const details = second === undefined ? first : { error: first, ...second };
    const line = `[${timestamp}] [${kind.toUpperCase()}] [${app}] [${module}] `
      + `[${location.file}] [${location.functionName}] ${message}${serialize(details)}`;
    const method = kind === 'trace' || kind === 'debug' ? 'debug' : kind === 'fatal' ? 'error' : kind;
    globalThis.console?.[method]?.(line);
  }
  return {
    trace: (message, details) => write('trace', message, details),
    debug: (message, details) => write('debug', message, details),
    info: (message, details) => write('info', message, details),
    warn: (message, details) => write('warn', message, details),
    error: (message, error, details) => write('error', message, error, details),
    fatal: (message, error, details) => write('fatal', message, error, details),
  };
}
