import { hsvToRgb, parseColorToRgb, rgbToHex, rgbToHsv, rgbToRgbaString, type HSV, type RGB } from "../../theme/palette";
import { isArray, isString } from "./is";

export interface GradientColorStop {
  color: string;
  percent: number;
}

/**
 * Antdv Next `AggregationColor` equivalent supporting hex, rgb/rgba, hsb/hsv,
 * alpha, and linear gradient stops.
 */
export class AggregationColor {
  private rgb: RGB;
  private gradientStops: GradientColorStop[] | null = null;

  constructor(input: string | RGB | AggregationColor | GradientColorStop[] = "#1677ff") {
    if (input instanceof AggregationColor) {
      this.rgb = { ...input.rgb };
      this.gradientStops = input.gradientStops ? input.gradientStops.map((s) => ({ ...s })) : null;
    } else if (isArray(input)) {
      this.gradientStops = input.map((s) => ({ color: s.color, percent: s.percent }));
      this.rgb = parseColorToRgb(input[0]?.color ?? "#1677ff");
    } else if (isString(input)) {
      const trimmed = input.trim();
      if (trimmed.startsWith("linear-gradient(")) {
        this.gradientStops = parseLinearGradientStops(trimmed);
        this.rgb = parseColorToRgb(this.gradientStops[0]?.color ?? "#1677ff");
      } else {
        this.rgb = parseColorToRgb(trimmed);
      }
    } else {
      this.rgb = {
        r: Math.max(0, Math.min(255, Math.round(input.r))),
        g: Math.max(0, Math.min(255, Math.round(input.g))),
        b: Math.max(0, Math.min(255, Math.round(input.b))),
        a: Math.max(0, Math.min(1, input.a ?? 1)),
      };
    }
  }

  get cleared(): boolean {
    return this.rgb.a === 0;
  }

  isGradient(): boolean {
    return this.gradientStops !== null && this.gradientStops.length > 0;
  }

  getColors(): GradientColorStop[] {
    if (this.gradientStops && this.gradientStops.length > 0) {
      return this.gradientStops.map((s) => ({ ...s }));
    }
    return [{ color: this.toCssString(), percent: 0 }];
  }

  toRgb(): RGB {
    return { ...this.rgb };
  }

  toRgbString(): string {
    return rgbToRgbaString(this.rgb);
  }

  toHsb(): { h: number; s: number; b: number; a: number } {
    const hsv: HSV = rgbToHsv(this.rgb);
    return {
      h: Math.round(hsv.h),
      s: Math.round(hsv.s * 100) / 100,
      b: Math.round(hsv.v * 100) / 100,
      a: this.rgb.a,
    };
  }

  toHsbString(): string {
    const { h, s, b, a } = this.toHsb();
    const sp = Math.round(s * 100);
    const bp = Math.round(b * 100);
    return a < 1 ? `hsba(${h}, ${sp}%, ${bp}%, ${a})` : `hsb(${h}, ${sp}%, ${bp}%)`;
  }

  toHex(): string {
    return rgbToHex(this.rgb).slice(1);
  }

  toHexString(): string {
    const hex = rgbToHex(this.rgb);
    if (this.rgb.a < 1) {
      const aHex = Math.round(this.rgb.a * 255).toString(16).padStart(2, "0");
      return `${hex}${aHex}`;
    }
    return hex;
  }

  toCssString(): string {
    if (this.isGradient()) {
      const stops = this.gradientStops!
        .slice()
        .sort((a, b) => a.percent - b.percent)
        .map((s) => `${s.color} ${Math.round(s.percent)}%`)
        .join(", ");
      return `linear-gradient(90deg, ${stops})`;
    }
    return this.rgb.a < 1 ? this.toRgbString() : this.toHexString();
  }

  static fromHsb(h: number, s: number, b: number, a = 1): AggregationColor {
    const rgb = hsvToRgb({ h, s, v: b });
    return new AggregationColor({ ...rgb, a });
  }

  setAlpha(a: number): AggregationColor {
    return new AggregationColor({ ...this.rgb, a: Math.max(0, Math.min(1, a)) });
  }

  equals(other: AggregationColor | null | undefined): boolean {
    if (!other) return false;
    return this.toCssString() === other.toCssString();
  }

  toString(): string {
    return this.toCssString();
  }
}

const GRADIENT_SPLIT_RE = /,(?![^(]*\))/;
const GRADIENT_DEG_RE = /^\d+deg$/i;
const GRADIENT_STOP_RE = /^(.*)\s+([\d.]+)%$/;

function parseLinearGradientStops(css: string): GradientColorStop[] {
  const inner = css.slice(css.indexOf("(") + 1, css.lastIndexOf(")"));
  const parts = inner.split(GRADIENT_SPLIT_RE).map((p) => p.trim());
  const stops: GradientColorStop[] = [];
  for (const part of parts) {
    if (GRADIENT_DEG_RE.test(part) || part.startsWith("to ")) continue;
    const m = part.match(GRADIENT_STOP_RE);
    if (m) {
      stops.push({ color: m[1].trim(), percent: parseFloat(m[2]) });
    } else if (part) {
      stops.push({ color: part, percent: stops.length === 0 ? 0 : 100 });
    }
  }
  return stops.length > 0 ? stops : [{ color: "#1677ff", percent: 0 }, { color: "#0958d9", percent: 100 }];
}

export const ANTD_PRESET_COLORS = [
  "pink",
  "magenta",
  "red",
  "volcano",
  "orange",
  "yellow",
  "gold",
  "lime",
  "green",
  "cyan",
  "blue",
  "geekblue",
  "purple",
] as const;

export type AntdPresetColorKey = (typeof ANTD_PRESET_COLORS)[number];

export const ANTD_PRESET_COLOR_HEX: Record<AntdPresetColorKey, string> = {
  pink: "#eb2f96",
  magenta: "#eb2f96",
  red: "#f5222d",
  volcano: "#fa541c",
  orange: "#fa8c16",
  yellow: "#fadb14",
  gold: "#faad14",
  lime: "#a0d911",
  green: "#52c41a",
  cyan: "#13c2c2",
  blue: "#1677ff",
  geekblue: "#2f54eb",
  purple: "#722ed1",
};
