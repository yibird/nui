import type { Align, Placement } from "nsh";
import { parseColorToRgb } from "../../theme";
import { ANTD_PRESET_COLOR_HEX, type AntdPresetColorKey } from "./color";
import { clamp } from "./style";

export type AntdPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "bottom"
  | "bottomLeft"
  | "bottomRight"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom";

export interface FloatingRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FloatingSize {
  width: number;
  height: number;
}

export interface ComputeFloatingPositionOptions {
  reference: FloatingRect;
  floating: FloatingSize;
  viewport: FloatingSize;
  placement?: AntdPlacement;
  offset?: number;
  margin?: number;
  flip?: boolean;
  shift?: boolean;
}

export interface ComputedFloatingPosition {
  x: number;
  y: number;
  side: Placement;
  align: Align;
  placement: AntdPlacement;
  available: FloatingSize;
  /** Cross-axis pixel coordinate of the reference center relative to the floating box */
  arrowOffset: number;
  /** Whether the floating element flipped to the opposite side */
  flipped: boolean;
}

export function mapAntdPlacement(p: AntdPlacement = "top"): {
  placement: Placement;
  align: Align;
} {
  switch (p) {
    case "topLeft": return { placement: "top", align: "start" };
    case "topRight": return { placement: "top", align: "end" };
    case "top": return { placement: "top", align: "center" };
    case "bottomLeft": return { placement: "bottom", align: "start" };
    case "bottomRight": return { placement: "bottom", align: "end" };
    case "bottom": return { placement: "bottom", align: "center" };
    case "leftTop": return { placement: "left", align: "start" };
    case "leftBottom": return { placement: "left", align: "end" };
    case "left": return { placement: "left", align: "center" };
    case "rightTop": return { placement: "right", align: "start" };
    case "rightBottom": return { placement: "right", align: "end" };
    case "right": return { placement: "right", align: "center" };
  }
}

export function unmapAntdPlacement(side: Placement, align: Align): AntdPlacement {
  if (side === "top") {
    return align === "start" ? "topLeft" : align === "end" ? "topRight" : "top";
  }
  if (side === "bottom") {
    return align === "start" ? "bottomLeft" : align === "end" ? "bottomRight" : "bottom";
  }
  if (side === "left") {
    return align === "start" ? "leftTop" : align === "end" ? "leftBottom" : "left";
  }
  return align === "start" ? "rightTop" : align === "end" ? "rightBottom" : "right";
}

export function oppositePlacement(side: Placement): Placement {
  if (side === "top") return "bottom";
  if (side === "bottom") return "top";
  if (side === "left") return "right";
  return "left";
}

export function getTransformOrigin(placement: Placement, align: Align): string[] {
  const h = align === "start" ? "0%" : align === "end" ? "100%" : "50%";
  const v = align === "start" ? "0%" : align === "end" ? "100%" : "50%";
  if (placement === "bottom") return [h, "0%"];
  if (placement === "top") return [h, "100%"];
  if (placement === "right") return ["0%", v];
  return ["100%", v];
}

function availableForSide(
  side: Placement,
  ref: FloatingRect,
  viewport: FloatingSize,
  offset: number,
  margin: number,
): FloatingSize {
  const maxW = Math.max(0, viewport.width - margin * 2);
  const maxH = Math.max(0, viewport.height - margin * 2);
  if (side === "top") return { width: maxW, height: Math.max(0, ref.y - offset - margin) };
  if (side === "bottom") return { width: maxW, height: Math.max(0, viewport.height - (ref.y + ref.height) - offset - margin) };
  if (side === "left") return { width: Math.max(0, ref.x - offset - margin), height: maxH };
  return { width: Math.max(0, viewport.width - (ref.x + ref.width) - offset - margin), height: maxH };
}

/**
 * Pure floating-ui-style positioning engine with offset, flip, shift,
 * available-space measurement, and arrow-offset calculation.
 */
export function computeFloatingPosition(
  options: ComputeFloatingPositionOptions,
): ComputedFloatingPosition {
  const { reference: ref, floating, viewport } = options;
  const offset = options.offset ?? 8;
  const margin = options.margin ?? 8;
  const allowFlip = options.flip !== false;
  const allowShift = options.shift !== false;

  const init = mapAntdPlacement(options.placement ?? "top");
  let side = init.placement;
  const align = init.align;
  let flipped = false;

  // Flip middleware: switch to opposite side when overflowing and opposite has strictly more room
  if (allowFlip) {
    const avail = availableForSide(side, ref, viewport, offset, margin);
    const isVert = side === "top" || side === "bottom";
    const needed = isVert ? floating.height : floating.width;
    const room = isVert ? avail.height : avail.width;
    if (needed > room) {
      const opp = oppositePlacement(side);
      const oppAvail = availableForSide(opp, ref, viewport, offset, margin);
      const oppRoom = isVert ? oppAvail.height : oppAvail.width;
      if (oppRoom > room) {
        side = opp;
        flipped = true;
      }
    }
  }

  let x = 0;
  let y = 0;

  if (side === "top" || side === "bottom") {
    y = side === "top" ? ref.y - floating.height - offset : ref.y + ref.height + offset;
    if (align === "start") x = ref.x;
    else if (align === "end") x = ref.x + ref.width - floating.width;
    else x = ref.x + ref.width / 2 - floating.width / 2;
  } else {
    x = side === "left" ? ref.x - floating.width - offset : ref.x + ref.width + offset;
    if (align === "start") y = ref.y;
    else if (align === "end") y = ref.y + ref.height - floating.height;
    else y = ref.y + ref.height / 2 - floating.height / 2;
  }

  // Shift middleware: keep floating box inside viewport margins
  if (allowShift) {
    const maxX = Math.max(margin, viewport.width - floating.width - margin);
    const maxY = Math.max(margin, viewport.height - floating.height - margin);
    x = clamp(x, margin, maxX);
    y = clamp(y, margin, maxY);
  }

  const arrowOffset =
    side === "top" || side === "bottom"
      ? clamp(ref.x + ref.width / 2 - x, 12, Math.max(12, floating.width - 12))
      : clamp(ref.y + ref.height / 2 - y, 12, Math.max(12, floating.height - 12));

  return {
    x,
    y,
    side,
    align,
    placement: unmapAntdPlacement(side, align),
    available: availableForSide(side, ref, viewport, offset, margin),
    arrowOffset,
    flipped,
  };
}

/**
 * Resolves background and high-contrast foreground colors for floating surfaces
 * (Tooltip, Popover, etc.) supporting Ant Design preset color keys or custom CSS colors.
 */
export function resolveFloatingSurfaceColors(
  color: string | undefined,
  fallbackBg: string,
  token: Record<string, unknown>,
  fallbackFg?: string,
): { bg: string; fg: string } {
  const bg = !color
    ? fallbackBg
    : color in ANTD_PRESET_COLOR_HEX
      ? String(token[`${color}6`] ?? ANTD_PRESET_COLOR_HEX[color as AntdPresetColorKey])
      : color;

  if (!color && fallbackFg !== undefined) {
    return { bg, fg: fallbackFg };
  }
  const rgb = parseColorToRgb(bg);
  if (rgb.a < 0.25) return { bg, fg: "rgba(0,0,0,0.88)" };
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return { bg, fg: lum > 0.65 ? "rgba(0,0,0,0.88)" : "#ffffff" };
}
