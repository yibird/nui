import type { CanvasRenderingContext2D } from "nsh";
import { AggregationColor } from "../_utils/color";
import type { ColorFormatType, ColorValueType } from "./types";

export const BOARD_W = 234;
export const BOARD_H = 160;
export const BAR_W = 194;
export const BAR_H = 8;

export function toAggregationColor(val: ColorValueType | undefined): AggregationColor {
  if (val instanceof AggregationColor) return val;
  if (Array.isArray(val)) return new AggregationColor(val);
  if (typeof val === "string" && val.trim()) return new AggregationColor(val);
  if (val === null) return new AggregationColor("rgba(0,0,0,0)");
  return new AggregationColor("#1677ff");
}

export function formatColorText(c: AggregationColor, fmt: ColorFormatType): string {
  if (fmt === "rgb") return c.toRgbString();
  if (fmt === "hsb") return c.toHsbString();
  return c.toHexString().toUpperCase();
}

export function drawCheckerboard(cx: CanvasRenderingContext2D, w: number, h: number, cell = 6, isDark = false) {
  cx.fillStyle = isDark ? "#1f1f1f" : "#ffffff";
  cx.fillRect(0, 0, w, h);
  cx.fillStyle = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";
  for (let y = 0; y < h; y += cell) {
    for (let x = 0; x < w; x += cell) {
      if ((Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 1) {
        cx.fillRect(x, y, cell, cell);
      }
    }
  }
}
