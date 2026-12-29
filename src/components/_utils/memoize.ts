import { createLruCache, type LruCache } from "./lruCache";

export interface MemoizeOptions<TArgs extends unknown[]> {
  /** Maximum number of cached entries (default `64`). */
  maxSize?: number;
  /** Custom cache key serializer for arguments. */
  keyResolver?: (...args: TArgs) => string;
}

export interface MemoizedFunction<TArgs extends unknown[], TResult> {
  (...args: TArgs): TResult;
  cache: LruCache<string, TResult>;
  clear: () => void;
}

function defaultKeyResolver(args: unknown[]): string {
  const len = args.length;
  if (len === 0) return "";
  if (len === 1) return String(args[0]);
  let key = String(args[0]);
  for (let i = 1; i < len; i += 1) {
    key += `\u0000${String(args[i])}`;
  }
  return key;
}

/**
 * Memoize pure functions with a bounded O(1) LRU cache.
 */
export function memoize<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => TResult,
  options: MemoizeOptions<TArgs> = {},
): MemoizedFunction<TArgs, TResult> {
  const cache = createLruCache<string, TResult>(options.maxSize ?? 64);
  const keyResolver = options.keyResolver;

  const memoized = ((...args: TArgs): TResult => {
    const key = keyResolver ? keyResolver(...args) : defaultKeyResolver(args);
    if (cache.has(key)) {
      return cache.get(key) as TResult;
    }
    const result = fn(...args);
    return cache.set(key, result);
  }) as MemoizedFunction<TArgs, TResult>;

  memoized.cache = cache;
  memoized.clear = () => cache.clear();

  return memoized;
}
