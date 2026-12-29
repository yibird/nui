import { createLruCache, type LruCache } from "./lruCache";

const SHARED_SVG_URI_CACHE = createLruCache<string, string>(256);

/**
 * Encode an SVG markup string into a cached `data:image/svg+xml;utf8,...` URI.
 */
export function encodeSvgUri(svg: string): string {
  return SHARED_SVG_URI_CACHE.getOrSet(
    svg,
    () => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
  );
}

/**
 * Create a bounded LRU cache for keyed SVG data URIs (icons, arrows, empty states, etc.).
 */
export function createSvgUriCache(maxSize = 32): LruCache<string, string> {
  return createLruCache<string, string>(maxSize);
}

/**
 * Retrieve or build & cache an SVG data URI under `key`.
 */
export function cachedSvgUri(
  cache: LruCache<string, string>,
  key: string,
  buildSvg: () => string,
): string {
  return cache.getOrSet(key, () => encodeSvgUri(buildSvg()));
}
