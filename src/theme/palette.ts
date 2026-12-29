/**
 * Ant Design HSV 10-step palette generator (exact math matching @ant-design/colors).
 */

import { createLruCache } from "../components/_utils/lruCache";

export interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HSV {
  h: number;
  s: number;
  v: number;
}

const HUE_STEP = 2;
const SATURATION_STEP = 0.16;
const SATURATION_STEP_2 = 0.05;
const BRIGHTNESS_STEP_1 = 0.05;
const BRIGHTNESS_STEP_2 = 0.15;
const LIGHT_COLOR_COUNT = 5;
const DARK_COLOR_COUNT = 4;

const DARK_COLOR_MAP = [
  { index: 7, amount: 15 },
  { index: 6, amount: 25 },
  { index: 5, amount: 30 },
  { index: 5, amount: 45 },
  { index: 5, amount: 65 },
  { index: 5, amount: 85 },
  { index: 4, amount: 90 },
  { index: 3, amount: 95 },
  { index: 2, amount: 97 },
  { index: 1, amount: 98 },
];

const NAMED_COLORS: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  red: "#ff0000",
  green: "#008000",
  blue: "#0000ff",
  yellow: "#ffff00",
  cyan: "#00ffff",
  magenta: "#ff00ff",
  gray: "#808080",
  grey: "#808080",
  orange: "#ffa500",
  purple: "#800080",
  pink: "#ffc0cb",
  transparent: "rgba(0,0,0,0)",
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

const RGB_RE = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/;
const RGB_CACHE = createLruCache<string, RGB>(256);
const ALPHA_COLOR_CACHE = createLruCache<string, string>(256);
const COMPUTE_ALPHA_CACHE = createLruCache<string, string>(128);
const MIX_COLOR_CACHE = createLruCache<string, string>(128);
const DARKEN_HEX_CACHE = createLruCache<string, string>(128);
const PALETTE_CACHE = createLruCache<string, string[]>(64);

function parseColorToRgbInternal(s: string): RGB {
  if (s.startsWith("#")) {
    let hex = s.slice(1);
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    } else if (hex.length === 4) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    }
    if (hex.length === 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16) || 0,
        g: parseInt(hex.slice(2, 4), 16) || 0,
        b: parseInt(hex.slice(4, 6), 16) || 0,
        a: 1,
      };
    }
    if (hex.length === 8) {
      return {
        r: parseInt(hex.slice(0, 2), 16) || 0,
        g: parseInt(hex.slice(2, 4), 16) || 0,
        b: parseInt(hex.slice(4, 6), 16) || 0,
        a: clamp((parseInt(hex.slice(6, 8), 16) || 0) / 255, 0, 1),
      };
    }
  }

  const rgbMatch = s.match(RGB_RE);
  if (rgbMatch) {
    let a = 1;
    if (rgbMatch[4] !== undefined) {
      a = rgbMatch[4].endsWith("%") ? parseFloat(rgbMatch[4]) / 100 : parseFloat(rgbMatch[4]);
    }
    return {
      r: clamp(Math.round(parseFloat(rgbMatch[1])), 0, 255),
      g: clamp(Math.round(parseFloat(rgbMatch[2])), 0, 255),
      b: clamp(Math.round(parseFloat(rgbMatch[3])), 0, 255),
      a: clamp(Number.isFinite(a) ? a : 1, 0, 1),
    };
  }

  return { r: 0, g: 0, b: 0, a: 1 };
}

export function parseColorToRgb(input: string): RGB {
  const raw = (input || "#000000").trim().toLowerCase();
  const s = NAMED_COLORS[raw] ?? raw;
  const cached = RGB_CACHE.getOrSet(s, () => parseColorToRgbInternal(s));
  return { r: cached.r, g: cached.g, b: cached.b, a: cached.a };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const h = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function rgbToRgbaString({ r, g, b, a }: RGB): string {
  const rr = clamp(Math.round(r), 0, 255);
  const gg = clamp(Math.round(g), 0, 255);
  const bb = clamp(Math.round(b), 0, 255);
  const aa = clamp(Math.round(a * 1000) / 1000, 0, 1);
  if (aa >= 1) return `rgb(${rr}, ${gg}, ${bb})`;
  return `rgba(${rr}, ${gg}, ${bb}, ${aa})`;
}

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  if (max !== min) {
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h, s, v };
}

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const hn = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) { r = c; g = x; }
  else if (hn < 120) { r = x; g = c; }
  else if (hn < 180) { g = c; b = x; }
  else if (hn < 240) { g = x; b = c; }
  else if (hn < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
    a: 1,
  };
}

export function mixColors(c1: string, c2: string, amountPercent: number): string {
  const key = `${c1}|${c2}|${amountPercent}`;
  return MIX_COLOR_CACHE.getOrSet(key, () => {
    const p = clamp(amountPercent / 100, 0, 1);
    const a = parseColorToRgb(c1);
    const b = parseColorToRgb(c2);
    return rgbToHex({
      r: a.r * (1 - p) + b.r * p,
      g: a.g * (1 - p) + b.g * p,
      b: a.b * (1 - p) + b.b * p,
      a: 1,
    });
  });
}

export function getAlphaColor(baseColor: string, alpha: number): string {
  const key = `${baseColor}|${alpha}`;
  return ALPHA_COLOR_CACHE.getOrSet(key, () => {
    const rgb = parseColorToRgb(baseColor);
    return rgbToRgbaString({ ...rgb, a: alpha });
  });
}

/**
 * Compute the lowest-alpha foreground color that composites onto `backgroundColor`
 * to match `frontColor` (exact port of antdv-next `util/getAlphaColor.ts`).
 */
export function computeAlphaColor(frontColor: string, backgroundColor: string): string {
  const key = `${frontColor}|${backgroundColor}`;
  return COMPUTE_ALPHA_CACHE.getOrSet(key, () => {
    const { r: fR, g: fG, b: fB, a: originAlpha } = parseColorToRgb(frontColor);
    if (originAlpha < 1) return frontColor;
    const { r: bR, g: bG, b: bB } = parseColorToRgb(backgroundColor);
    for (let fA = 0.01; fA <= 1; fA += 0.01) {
      const r = Math.round((fR - bR * (1 - fA)) / fA);
      const g = Math.round((fG - bG * (1 - fA)) / fA);
      const b = Math.round((fB - bB * (1 - fA)) / fA);
      if (r >= 0 && r <= 255 && g >= 0 && g <= 255 && b >= 0 && b <= 255) {
        return rgbToRgbaString({ r, g, b, a: Math.round(fA * 100) / 100 });
      }
    }
    return rgbToRgbaString({ r: fR, g: fG, b: fB, a: 1 });
  });
}

export function darkenHex(baseColor: string, brightnessPercent: number): string {
  const key = `${baseColor}|${brightnessPercent}`;
  return DARKEN_HEX_CACHE.getOrSet(key, () => {
    const rgb = parseColorToRgb(baseColor);
    // Matches FastColor.darken(amount) using HSL lightness shift
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    const nl = clamp(l - brightnessPercent / 100, 0, 1);
    const hue2rgb = (p: number, q: number, t: number) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    let nr = nl;
    let ng = nl;
    let nb = nl;
    if (s !== 0) {
      const q = nl < 0.5 ? nl * (1 + s) : nl + s - nl * s;
      const p = 2 * nl - q;
      nr = hue2rgb(p, q, h + 1 / 3);
      ng = hue2rgb(p, q, h);
      nb = hue2rgb(p, q, h - 1 / 3);
    }
    return rgbToHex({ r: nr * 255, g: ng * 255, b: nb * 255, a: 1 });
  });
}

function getHue(hsv: HSV, i: number, isLight: boolean): number {
  let hue: number;
  if (Math.round(hsv.h) >= 60 && Math.round(hsv.h) <= 240) {
    hue = isLight ? Math.round(hsv.h) - HUE_STEP * i : Math.round(hsv.h) + HUE_STEP * i;
  } else {
    hue = isLight ? Math.round(hsv.h) + HUE_STEP * i : Math.round(hsv.h) - HUE_STEP * i;
  }
  if (hue < 0) hue += 360;
  else if (hue >= 360) hue -= 360;
  return hue;
}

function getSaturation(hsv: HSV, i: number, isLight: boolean): number {
  if (hsv.h === 0 && hsv.s === 0) return hsv.s;
  let sat: number;
  if (isLight) {
    sat = hsv.s - SATURATION_STEP * i;
  } else if (i === DARK_COLOR_COUNT) {
    sat = hsv.s + SATURATION_STEP;
  } else {
    sat = hsv.s + SATURATION_STEP_2 * i;
  }
  if (sat > 1) sat = 1;
  if (isLight && i === LIGHT_COLOR_COUNT && sat > 0.1) sat = 0.1;
  if (sat < 0.06) sat = 0.06;
  return Math.round(sat * 100) / 100;
}

function getValue(hsv: HSV, i: number, isLight: boolean): number {
  let val = isLight ? hsv.v + BRIGHTNESS_STEP_1 * i : hsv.v - BRIGHTNESS_STEP_2 * i;
  return clamp(Math.round(val * 100) / 100, 0, 1);
}

export function generatePalette(
  color: string,
  options?: { theme?: "default" | "dark"; backgroundColor?: string },
): string[] {
  const key = `${color}|${options?.theme ?? "default"}|${options?.backgroundColor ?? ""}`;
  return PALETTE_CACHE.getOrSet(key, () => {
    const patterns: string[] = [];
    const pColor = parseColorToRgb(color);
    const hsv = rgbToHsv(pColor);

    for (let i = LIGHT_COLOR_COUNT; i > 0; i -= 1) {
      patterns.push(rgbToHex(hsvToRgb({
        h: getHue(hsv, i, true),
        s: getSaturation(hsv, i, true),
        v: getValue(hsv, i, true),
      })));
    }
    patterns.push(rgbToHex(pColor));
    for (let i = 1; i <= DARK_COLOR_COUNT; i += 1) {
      patterns.push(rgbToHex(hsvToRgb({
        h: getHue(hsv, i, false),
        s: getSaturation(hsv, i, false),
        v: getValue(hsv, i, false),
      })));
    }

    if (options?.theme === "dark") {
      const bg = options.backgroundColor || "#141414";
      return DARK_COLOR_MAP.map(({ index, amount }) => mixColors(bg, patterns[index], amount));
    }
    return patterns;
  });
}

/** Alias kept for compatibility with external callers */
export const generateAntdPalette = generatePalette;
