import type { StyleProp, ViewStyle } from "nsh";
import { getAlphaColor } from "../../theme/palette";

export function cx(...parts: Array<string | false | null | undefined>): string {
  const out: string[] = [];
  for (const p of parts) {
    if (p && p.trim()) out.push(p.trim());
  }
  return out.join(" ");
}

export function mergeStyles<T>(...styles: Array<StyleProp<T> | undefined | false | null>): StyleProp<T> {
  const list: Array<StyleProp<T>> = [];
  for (const s of styles) {
    if (s !== undefined && s !== null && s !== false) {
      list.push(s);
    }
  }
  if (list.length === 0) return undefined;
  if (list.length === 1) return list[0];
  return list as StyleProp<T>;
}

export function toNumber(val: number | string | undefined, fallback = 0): number {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string") {
    const n = parseFloat(val);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

export function parseSize(val: number | string | undefined, fallback?: number | `${number}%`): number | `${number}%` | undefined {
  if (val === undefined) return fallback;
  if (typeof val === "number") return val;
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

/**
 * Parse simple Ant Design padding string like "8px 12px" or "12px 16px 8px 16px"
 * into numeric NSH ViewStyle padding fields.
 */
export function parsePaddingShorthand(value: string | number): Partial<ViewStyle> {
  if (typeof value === "number") return { padding: value };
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
}
