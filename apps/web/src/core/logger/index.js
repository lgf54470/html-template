/**
 * Frontend logger — mirrors backend logger contract (AGENTS.md § 10).
 * Uses %c CSS styling in browsers for color output.
 */

const LEVELS = { TRACE: 0, DEBUG: 1, INFO: 2, WARN: 3, ERROR: 4, FATAL: 5 };
const LEVEL_LABELS = { 0: 'TRACE', 1: 'DEBUG', 2: 'INFO', 3: 'WARN', 4: 'ERROR', 5: 'FATAL' };

const COLORS = {
  TRACE: 'color: #888; font-style: italic;',
  DEBUG: 'color: #06b6d4;',
  INFO: 'color: #22c55e;',
  WARN: 'color: #eab308;',
  ERROR: 'color: #ef4444;',
  FATAL: 'color: #fff; background: #dc2626; font-weight: bold;',
};

const currentLevel = () => {
  const saved = localStorage.getItem('log:level');
  return saved ? (LEVELS[saved.toUpperCase()] ?? LEVELS.DEBUG) : LEVELS.DEBUG;
};

function parseCallerFrame() {
  const err = new Error();
  const stack = err.stack || '';
  const lines = stack.split('\n');
  for (let i = 2; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('/logger/')) continue;
    const m = line.match(/at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?$/);
    if (m) {
      const func = (m[1] || 'anonymous').trim();
      const filePath = m[2];
      const fileName = filePath.split(/[/\\]/).pop();
      return { file: fileName, func, line: m[3], col: m[4] };
    }
  }
  return { file: '', func: '', line: '', col: '' };
}

// SEC-009: Redact sensitive values in log output
const SENSITIVE_KEYS = ['password', 'token', 'secret', 'key', 'auth', 'credential', 'apiKey'];

function redactValue(key, val) {
  const lowerKey = key.toLowerCase();
  if (SENSITIVE_KEYS.some(k => lowerKey.includes(k))) return '[REDACTED]';
  return typeof val === 'object' ? JSON.stringify(val) : val;
}

function formatData(data) {
  if (!data || Object.keys(data).length === 0) return '';
  const parts = [];
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    parts.push(`${k}=${redactValue(k, v)}`);
  }
  return parts.length ? '  ' + parts.join(' ') : '';
}

export function createLogger({ app, module }) {
  function log(level, message, errOrData, data) {
    if (LEVELS[level] < currentLevel()) return;

    let err = null;
    let payload = data;
    if (errOrData instanceof Error) {
      err = errOrData;
      payload = data;
    } else if (errOrData && typeof errOrData === 'object') {
      payload = errOrData;
    }

    const frame = parseCallerFrame();
    const levelStr = LEVEL_LABELS[LEVELS[level]];
    const color = COLORS[levelStr] || '';
    const label = `%c[${levelStr}]%c [${app}][${module}] ${frame.file ? `[${frame.file}]` : ''}${frame.func ? ` [${frame.func}]` : ''}`;
    const dataStr = payload ? formatData(payload) : '';
    const errStr = err ? `\n  ${err.stack || err.message}` : '';

    const consoleMethod = level === 'FATAL' || level === 'ERROR' ? 'error'
      : level === 'WARN' ? 'warn' : 'log';
    console[consoleMethod](`${label} ${message}${dataStr}${errStr}`, color, '');
  }

  return {
    trace: (msg, data) => log('TRACE', msg, data),
    debug: (msg, data) => log('DEBUG', msg, data),
    info: (msg, data) => log('INFO', msg, data),
    warn: (msg, data) => log('WARN', msg, data),
    error: (msg, err, data) => log('ERROR', msg, err, data),
    fatal: (msg, err, data) => log('FATAL', msg, err, data),
  };
}