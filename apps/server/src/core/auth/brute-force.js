/**
 * core/auth/brute-force.js —— 登录暴力破解防护（ARCHITECTURE.md § 6.4）。
 *
 * 按来源 IP + 时间窗口计数，连续失败触发指数退避锁定：
 *   锁定时间 = min(baseDelayMs * 2^(failures-1), maxLockMs)
 * 进程内实现（Cloudflare 多实例场景可选配 KV 做跨实例计数，模板不做）。
 */

export class BruteForceGuard {
  /**
   * @param {{ maxFailures?: number; baseDelayMs?: number; maxLockMs?: number; now?: () => number }} [opts]
   */
  constructor({ maxFailures = 9, baseDelayMs = 1000, maxLockMs = 15 * 60 * 1000, now = Date.now } = {}) {
    this.maxFailures = maxFailures;
    this.baseDelayMs = baseDelayMs;
    this.maxLockMs = maxLockMs;
    this.now = now;
    this.enabled = maxFailures > 0;
    /** @type {Map<string, { failures: number; lockUntil: number }>} */
    this.entries = new Map();
  }

  /**
   * 该 IP 当前是否被锁定；是则返回剩余毫秒，否则 0。
   * 注意：从未锁定（lockUntil=0）的条目不能删除——isLocked() 会被每次请求调用，
   * 若把计数条目清掉，失败计数将永远无法累积到 maxFailures。
   */
  lockRemainingMs(ip) {
    if (!this.enabled) return 0;
    const entry = this.entries.get(ip);
    if (!entry) return 0;
    if (entry.lockUntil <= 0) return 0;
    const remaining = entry.lockUntil - this.now();
    if (remaining <= 0) {
      this.entries.delete(ip);
      return 0;
    }
    return remaining;
  }

  /** 是否被锁定。 */
  isLocked(ip) {
    return this.lockRemainingMs(ip) > 0;
  }

  /**
   * 登记一次失败。连续失败达到 maxFailures 后触发指数退避锁定：
   *   锁定时间 = min(baseDelayMs * 2^(failures - maxFailures), maxLockMs)
   * 返回新的锁定截止时间（毫秒时间戳；0 表示未锁定）。
   * @returns {number}
   */
  registerFailure(ip) {
    if (!this.enabled) return 0;
    const now = this.now();
    const entry = this.entries.get(ip) ?? { failures: 0, lockUntil: 0 };
    entry.failures += 1;
    if (entry.failures >= this.maxFailures) {
      const backoffMs = Math.min(this.baseDelayMs * 2 ** (entry.failures - this.maxFailures), this.maxLockMs);
      entry.lockUntil = now + backoffMs;
    }
    this.entries.set(ip, entry);
    return entry.lockUntil;
  }

  /** 登录成功后清零计数（maxFailures=0 时为 no-op）。 */
  reset(ip) {
    if (!this.enabled) return;
    this.entries.delete(ip);
  }
}
