/**
 * Logger — unified logging with color, level filtering, and automatic stack-trace resolution.
 *
 * Usage:
 *   const log = createLogger({ app: 'server', module: 'notes' });
 *   log.info('note created', { noteId: 42, traceId });
 */

const LEVELS = { TRACE: 0, DEBUG: 1, INFO: 2, WARN: 3, ERROR: 4, FATAL: 5 };
const LEVEL_LABELS = { 0: 'TRACE', 1: 'DEBUG', 2: 'INFO', 3: 'WARN', 4: 'ERROR', 5: 'FATAL' };

// ANSI color codes
const COLORS = {
  TRACE: '\x1b[2m',   // dim
  DEBUG: '\x1b[36m',  // cyan
  INFO:  '\x1b[32m',  // green
  WARN:  '\x1b[33m',  // yellow
  ERROR: '\x1b[31m',  // red
  FATAL: '\x1b[41;37m', // red bg, white fg
  RESET: '\x1b[0m',
  DIM:   '\x1b[2m',
};

// Hash a module name to a consistent color index for visual grouping
function moduleColorHash(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = ((h << 5) - h + name.charCodeAt(i)) | 0;
  return 31 + (Math.abs(h) % 6); // 31-36 ANSI color range
}

const currentLevel = () => {
  const env = process.env.LOG_LEVEL?.toUpperCase() || (process.env.NODE_ENV === 'production' ? 'INFO' : 'DEBUG');
  return LEVELS[env] ?? LEVELS.DEBUG;
};

/**
 * Parse the first meaningful frame from Error.stack beyond logger internals.
 * Returns { file, func, line, col } or empty strings.
 */
function parseCallerFrame() {
  const err = new Error();
  const stack = err.stack || '';
  const lines = stack.split('\n');
  // Skip the first two frames (Error c'tor + parseCallerFrame itself)
  // and also skip frames that contain logger internals
  for (let i = 2; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('/logger/') || line.includes('__logger_internal')) continue;
    // Match file path and optional function name
    const m = line.match(/at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?$/);
    if (m) {
      const func = (m[1] || '').trim();
      const filePath = m[2];
      const lineNum = m[3];
      const colNum = m[4];
      // Extract just filename from full path
      const fileName = filePath.split(/[/\\]/).pop();
      return { file: fileName, func, line: lineNum, col: colNum };
    }
  }
  return { file: '', func: '', line: '', col: '' };
}

function formatTimestamp() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  const ms = String(d.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

// SEC-009: Keys whose values should be redacted in log output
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

function formatError(err) {
  if (!err) return '';
  if (err instanceof Error) {
    return `\n  ${err.stack || err.message}`;
  }
  return ` ${err}`;
}

export function createLogger({ app, module }) {
  const modColorCode = moduleColorHash(module);

  function log(level, message, errOrData, data) {
    if (LEVELS[level] < currentLevel()) return;

    let err = null;
    let payload = data;
    if (errOrData instanceof Error) {
      err = errOrData;
      payload = data;
    } else if (errOrData && typeof errOrData === 'object' && !Array.isArray(errOrData)) {
      payload = errOrData;
    }

    const frame = parseCallerFrame();
    const ts = formatTimestamp();
    const levelStr = LEVEL_LABELS[LEVELS[level]];
    const color = COLORS[levelStr] || '';
    const modColor = `\x1b[${modColorCode}m`;

    const prefix = `${COLORS.DIM}${ts}${COLORS.RESET} ${color}[${levelStr}]${COLORS.RESET} ${modColor}[${app}][${module}]${COLORS.RESET}`;
    const loc = frame.file ? ` ${COLORS.DIM}[${frame.file}]${frame.func ? ` [${frame.func}]` : ''}${COLORS.RESET}` : '';
    const dataStr = payload ? formatData(payload) : '';
    const errStr = formatError(err);

    const line = `${prefix}${loc} ${message}${dataStr}${errStr}`;

    if (level === 'FATAL' || level === 'ERROR') {
      console.error(line);
    } else if (level === 'WARN') {
      console.warn(line);
    } else {
      console.log(line);
    }
  }

  return {
    trace: (msg, data) => log('TRACE', msg, data),
    debug: (msg, data) => log('DEBUG', msg, data),
    info:  (msg, data) => log('INFO', msg, data),
    warn:  (msg, data) => log('WARN', msg, data),
    error: (msg, err, data) => log('ERROR', msg, err, data),
    fatal: (msg, err, data) => log('FATAL', msg, err, data),
  };
}