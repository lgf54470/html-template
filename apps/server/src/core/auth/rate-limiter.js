export class LoginRateLimiter {
  constructor({ maxAttempts = 5, windowMs = 300_000, baseLockMs = 1_000, now = () => Date.now() } = {}) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
    this.baseLockMs = baseLockMs;
    this.now = now;
    this.entries = new Map();
  }

  check(key) {
    const entry = this.entries.get(key);
    if (!entry) return { allowed: true };
    const current = this.now();
    if (entry.lockedUntil > current) return { allowed: false, retryAfterMs: entry.lockedUntil - current };
    if (entry.windowStarted + this.windowMs <= current) {
      this.entries.delete(key);
      return { allowed: true };
    }
    return { allowed: true };
  }

  fail(key) {
    const current = this.now();
    const previous = this.entries.get(key);
    const entry = previous && previous.windowStarted + this.windowMs > current
      ? previous
      : { attempts: 0, windowStarted: current, lockedUntil: 0 };
    entry.attempts += 1;
    if (entry.attempts > this.maxAttempts) {
      entry.lockedUntil = current + this.baseLockMs * 2 ** (entry.attempts - this.maxAttempts - 1);
    }
    this.entries.set(key, entry);
    return { locked: entry.lockedUntil > current, retryAfterMs: Math.max(0, entry.lockedUntil - current) };
  }

  success(key) {
    this.entries.delete(key);
  }
}
