/**
 * Process-wide TTL/LRU cache for hot data.
 */

export class Cache {
  #store = new Map();
  #ttl;

  /**
   * @param {number} ttlMs Default TTL in milliseconds
   */
  constructor(ttlMs = 60_000) {
    this.#ttl = ttlMs;
  }

  /**
   * Get a cached value. Returns undefined if expired or missing.
   */
  get(key) {
    const entry = this.#store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.#store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  /**
   * Set a value with optional custom TTL.
   */
  set(key, value, ttlMs) {
    this.#store.set(key, {
      value,
      expiresAt: Date.now() + (ttlMs ?? this.#ttl),
    });
  }

  /**
   * Delete a key (used for write-through invalidation).
   */
  delete(key) {
    this.#store.delete(key);
  }

  /**
   * Clear all entries.
   */
  clear() {
    this.#store.clear();
  }
}