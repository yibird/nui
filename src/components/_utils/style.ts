import type { StyleProp, ViewStyle } from "nsh";
import { getAlphaColor } from "../../theme/palette";
import { isFiniteNumber, isNullish, isNumber, isString } from "./is";
import { createLruCache } from "./lruCache";

const REGEXP_ESCAPE_RE = /[.*+?^${}()|[\]\\]/g;

export function escapeRegExp(value: string): string {
  return value.replace(REGEXP_ESCAPE_RE, "\\$&");
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  let first: string | undefined;
  let out: string[] | undefined;
  for (let i = 0; i < parts.length; i++) {
    const raw = parts[i];
    if (!raw) continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (first === undefined) {
      first = trimmed;
    } else if (!out) {
      out = [first, trimmed];
    } else {
      out.push(trimmed);
    }
  }
  if (out) return out.join(" ");
  return first ?? "";
}

export function mergeStyles<T>(...styles: Array<StyleProp<T> | undefined | false | null>): StyleProp<T> {
  let first: StyleProp<T> | undefined;
  let list: Array<StyleProp<T>> | undefined;
  for (let i = 0; i < styles.length; i++) {
    const s = styles[i];
    if (isNullish(s) || s === false) continue;
    if (first === undefined) {
      first = s;
    } else if (!list) {
      list = [first, s];
    } else {
      list.push(s);
    }
  }
  if (list) return list as StyleProp<T>;
  return first;
}

export function toNumber(val: number | string | undefined, fallback = 0): number {
  if (isFiniteNumber(val)) return val;
  if (isString(val)) {
    const n = parseFloat(val);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

export function parseSize(val: number | string | undefined, fallback?: number | `${number}%`): number | `${number}%` | undefined {
  if (val === undefined) return fallback;
  if (isNumber(val)) return val;
  const trimmed = val.trim();
  if (trimmed.endsWith("%")) return trimmed as `${number}%`;
  const n = parseFloat(trimmed);
  return Number.isFinite(n) ? n : fallback;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function alphaColor(color: string, alpha: number): string {
  return getAlphaColor(color, alpha);
}

const PADDING_CACHE = createLruCache<string, Partial<ViewStyle>>(64);

/**
 * Parse simple Ant Design padding string like "8px 12px" or "12px 16px 8px 16px"
 * into numeric NSH ViewStyle padding fields.
 */
export function parsePaddingShorthand(value: string | number): Partial<ViewStyle> {
  if (isNumber(value)) return { padding: value };
  return PADDING_CACHE.getOrSet(value, () => {
    const parts = value
      .trim()
      .split(/\s+/)
      .map((p) => parseFloat(p) || 0);
    if (parts.length === 1) return { padding: parts[0] };
    if (parts.length === 2) return { paddingVertical: parts[0], paddingHorizontal: parts[1] };
    if (parts.length === 3) {
      return { paddingTop: parts[0], paddingHorizontal: parts[1], paddingBottom: parts[2] };
    }
    return {
      paddingTop: parts[0],
      paddingRight: parts[1],
      paddingBottom: parts[2],
      paddingLeft: parts[3],
    };
  });
}
