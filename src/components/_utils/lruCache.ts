export interface LruCache<K, V> {
  get: (key: K) => V | undefined;
  set: (key: K, value: V) => V;
  getOrSet: (key: K, factory: () => V) => V;
  has: (key: K) => boolean;
  delete: (key: K) => boolean;
  clear: () => void;
  readonly size: number;
}

/**
 * Bounded O(1) Least-Recently-Used cache backed by Map insertion order.
 */
export function createLruCache<K, V>(maxSize = 64): LruCache<K, V> {
  const limit = Math.max(1, Math.floor(maxSize));
  const map = new Map<K, V>();

  const get = (key: K): V | undefined => {
    if (!map.has(key)) return undefined;
    const value = map.get(key) as V;
    map.delete(key);
    map.set(key, value);
    return value;
  };

  const set = (key: K, value: V): V => {
    if (map.has(key)) {
      map.delete(key);
    } else if (map.size >= limit) {
      const oldest = map.keys().next().value;
      if (oldest !== undefined) map.delete(oldest);
    }
    map.set(key, value);
    return value;
  };

  const getOrSet = (key: K, factory: () => V): V => {
    if (map.has(key)) {
      const cached = map.get(key) as V;
      map.delete(key);
      map.set(key, cached);
      return cached;
    }
    return set(key, factory());
  };

  return {
    get,
    set,
    getOrSet,
    has: (key: K) => map.has(key),
    delete: (key: K) => map.delete(key),
    clear: () => map.clear(),
    get size() {
      return map.size;
    },
  };
}
