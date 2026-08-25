/**
 * core/cache —— 进程内 TTL 缓存（ARCHITECTURE.md § 6.5）。
 *
 * 两层用法：
 * 1. 热数据缓存（Process-wide TTL）：app_settings 整表、密码哈希等高频读数据，
 *    默认 TTL 60s；写操作执行写穿透（write-through），写库成功后立即更新/失效。
 * 2. 请求级缓存：同一请求内多次读同一 key 只查一次库，请求结束自动失效
 *    （在 Hono 中用 c.set/c.get 承载，见 core/http）。
 *
 * 注意：Cloudflare Workers 多实例运行，进程内缓存是“尽力而为的最终一致”，
 * 因此 TTL 刻意较短且只用于读多写少的配置类数据。
 */

/**
 * @template T
 */
export class TtlCache {
  /**
   * @param {{ ttlMs?: number; maxSize?: number; now?: () => number }} [opts]
   */
  constructor({ ttlMs = 60_000, maxSize = 1000, now = Date.now } = {}) {
    this.ttlMs = ttlMs;
    this.maxSize = maxSize;
    this.now = now;
    /** @type {Map<string, { value: T; expiresAt: number }>} */
    this.store = new Map();
  }

  /** 取缓存值；过期或不存在返回 undefined。 */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= this.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  /** 写入缓存（覆盖 TTL 为 maxAgeMs，默认实例 TTL）。 */
  set(key, value, maxAgeMs = this.ttlMs) {
    if (this.store.size >= this.maxSize && !this.store.has(key)) {
      // FIFO 淘汰最旧的一条，避免缓存无限膨胀
      const oldest = this.store.keys().next().value;
      this.store.delete(oldest);
    }
    this.store.set(key, { value, expiresAt: this.now() + maxAgeMs });
  }

  /** 删除 key。 */
  delete(key) {
    this.store.delete(key);
  }

  /** 清空。 */
  clear() {
    this.store.clear();
  }

  /** 清理全部过期条目，返回清理数量。 */
  sweep() {
    const now = this.now();
    let removed = 0;
    for (const [key, entry] of this.store) {
      if (entry.expiresAt <= now) {
        this.store.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  get size() {
    return this.store.size;
  }

  has(key) {
    return this.get(key) !== undefined;
  }
}

/**
 * 键前缀缓存：所有 key 统一加前缀，避免不同域（如 settings 与 auth）串数据。
 * 返回与 TtlCache 相同接口的对象。
 * @param {TtlCache} cache
 * @param {string} prefix
 */
export function prefixedCache(cache, prefix) {
  return {
    get: (key) => cache.get(`${prefix}:${key}`),
    set: (key, value, ttlMs) => cache.set(`${prefix}:${key}`, value, ttlMs),
    delete: (key) => cache.delete(`${prefix}:${key}`),
    clear: () => cache.clear(),
  };
}
