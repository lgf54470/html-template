const CACHE_KEY = 'requestCache';

export function requestCache(c) {
  let cache = c.get(CACHE_KEY);
  if (!cache) {
    cache = new Map();
    c.set(CACHE_KEY, cache);
  }
  return {
    get: (key) => cache.get(key),
    set: (key, value) => { cache.set(key, value); return value; },
    has: (key) => cache.has(key),
  };
}
