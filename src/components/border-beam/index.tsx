import { Animated, Canvas, cleanup, computed, createAnimatedValue, effect, View } from "nsh";
import type { JSX } from "nsh";
import { alphaColor, cx, mergeStyles, toNumber } from "../_utils/style";
import { useToken } from "../../theme";
import type { BorderBeamColor, BorderBeamProps } from "./types";

export type { BorderBeamGradientItem, BorderBeamGradient, BorderBeamColor, BorderBeamItem, BorderBeamProps } from "./types";

export const DEFAULT_BORDER_BEAM_DURATION = 6;
export const MAX_BEAM_COLOR_STOP_PERCENT = 70;

export function getBorderBeamGradient(value?: BorderBeamColor): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") {
    return `linear-gradient(90deg, transparent 0%, ${value} ${MAX_BEAM_COLOR_STOP_PERCENT}%, transparent 100%)`;
  }
  if (Array.isArray(value) && value.length > 0) {
    const stops = value.map((item) => `${item.color} ${item.percent}%`).join(", ");
    return `linear-gradient(90deg, transparent 0%, ${stops}, transparent 100%)`;
  }
  return undefined;
}

interface BeamSegmentDef {
  strokeColor: string;
  /** Fraction of beam length covered (0..1) */
  lengthFraction: number;
  /** Offset from tail start as fraction of beam length (0..1) */
  offsetFraction: number;
  widthScale: number;
}

function buildBeamSegments(color: BorderBeamColor | undefined, fallbackColor: string): BeamSegmentDef[] {
  if (Array.isArray(color) && color.length > 0) {
    const sorted = color.slice().sort((a, b) => a.percent - b.percent);
    const out: BeamSegmentDef[] = [];
    // Soft halo contained inside rounded card bounds
    const haloColor = sorted[sorted.length - 1]?.color ?? fallbackColor;
    out.push({ strokeColor: alphaColor(haloColor, 0.14), lengthFraction: 0.9, offsetFraction: 0.08, widthScale: 2.2 });
    const count = sorted.length;
    for (let i = 0; i < count; i++) {
      const stop = sorted[i];
      const next = sorted[i + 1];
      const start = Math.max(0, Math.min(1, stop.percent / 100));
      const end = next ? Math.max(start + 0.08, Math.min(1, next.percent / 100)) : 1;
      const alpha = 0.25 + 0.75 * ((i + 1) / count);
      out.push({
        strokeColor: alphaColor(stop.color, alpha),
        lengthFraction: Math.max(0.12, end - start),
        offsetFraction: start,
        widthScale: 1,
      });
    }
    return out;
  }
  const c = typeof color === "string" && color.length > 0 ? color : fallbackColor;
  return [
    { strokeColor: alphaColor(c, 0.12), lengthFraction: 0.92, offsetFraction: 0.06, widthScale: 2.2 },
    { strokeColor: alphaColor(c, 0.22), lengthFraction: 0.78, offsetFraction: 0.22, widthScale: 1.6 },
    { strokeColor: alphaColor(c, 0.35), lengthFraction: 0.62, offsetFraction: 0.38, widthScale: 1.0 },
    { strokeColor: alphaColor(c, 0.58), lengthFraction: 0.42, offsetFraction: 0.58, widthScale: 1.0 },
    { strokeColor: alphaColor(c, 0.82), lengthFraction: 0.24, offsetFraction: 0.76, widthScale: 1.0 },
    { strokeColor: alphaColor(c, 1.0), lengthFraction: 0.12, offsetFraction: 0.88, widthScale: 1.1 },
  ];
}

export function BorderBeam(props: BorderBeamProps): JSX.Element {
  const { token } = useToken();

  const progress = createAnimatedValue(0);

  let activeAnim: { stop: () => void } | null = null;
  effect(() => {
    const durSec =
      typeof props.duration === "number" && Number.isFinite(props.duration) && props.duration > 0
        ? props.duration
        : DEFAULT_BORDER_BEAM_DURATION;
    activeAnim?.stop();
    progress.set(0);
    if (token().motion === false) return;
    const anim = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: durSec * 1000,
        easing: "linear",
      }),
    );
    activeAnim = anim;
    anim.start();
  });

  cleanup(() => {
    activeAnim?.stop();
  });

  const resolvedOutset = () => toNumber(props.outset, 0);
  const maxOutset = () => {
    const base = resolvedOutset();
    const items = props.items;
    if (!items || items.length === 0) return base;
    let m = base;
    for (const it of items) {
      const o = toNumber(it.outset, base);
      if (o > m) m = o;
    }
    return m;
  };

  const resolvedBeamDefs = computed(() => {
    const items = props.items && props.items.length > 0 ? props.items : undefined;
    const count = items
      ? items.length
      : typeof props.count === "number" && Number.isFinite(props.count) && props.count >= 1
        ? Math.floor(props.count)
        : 1;
    const defaultColor = token().colorPrimary;
    const out: BeamSegmentDef[][] = [];
    for (let i = 0; i < count; i++) {
      out.push(buildBeamSegments(items?.[i]?.color ?? props.color, defaultColor));
    }
    return out;
  });

  return (
    <View
      class={cx(props.rootClass, props.class)}
      style={mergeStyles({ position: "relative" }, props.style)}
    >
      {props.children}
      <Canvas
        style={{
          position: "absolute",
          top: -maxOutset(),
          left: -maxOutset(),
          right: -maxOutset(),
          bottom: -maxOutset(),
          pointerEvents: "none",
        }}
        draw={(ctx, size) => {
          const w = size.width;
          const h = size.height;
          if (w <= 2 || h <= 2) return;

          const items = props.items && props.items.length > 0 ? props.items : undefined;
          const beamDefs = resolvedBeamDefs();
          const count = beamDefs.length;
          const defaultLineWidth = toNumber(props.lineWidth, 1) || 1;
          const defaultBeamSize = toNumber(props.size, 100) || 100;
          const baseOutset = resolvedOutset();
          const outerOutset = maxOutset();
          const rBase = Math.max(0, Math.min(props.borderRadius ?? token().borderRadiusLG, w / 2, h / 2));

          ctx.clearRect(0, 0, w, h);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(0, 0, w, h, rBase);
          ctx.clip();

          for (let i = 0; i < count; i++) {
            const item = items?.[i];
            const lw = toNumber(item?.lineWidth, defaultLineWidth) || 2;
            const beamLen = Math.max(16, toNumber(item?.size, defaultBeamSize));
            const itemOutset = toNumber(item?.outset, baseOutset);
            const inset = Math.max(0, outerOutset - itemOutset);
            const pad = Math.max(1, lw / 2) + inset;
            const rw = Math.max(1, w - pad * 2);
            const rh = Math.max(1, h - pad * 2);
            const r = Math.max(0, Math.min(rBase - pad, rw / 2, rh / 2));

            // Exact perimeter of rounded rect
            const straightW = Math.max(0, rw - r * 2);
            const straightH = Math.max(0, rh - r * 2);
            const perimeter = 2 * (straightW + straightH) + 2 * Math.PI * r;
            if (perimeter <= 4) continue;

            const clampedBeamLen = Math.min(beamLen, perimeter * 0.75);
            const phase = i / count;
            const segs = beamDefs[i]!;

            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            for (const seg of segs) {
              const segLen = Math.max(4, clampedBeamLen * seg.lengthFraction);
              const gapLen = Math.max(1, perimeter - segLen);
              const segStartOffset = clampedBeamLen * seg.offsetFraction;
              const baseOffset = -(phase * perimeter + segStartOffset);

              ctx.beginPath();
              ctx.roundRect(pad, pad, rw, rh, r);
              ctx.strokeStyle = seg.strokeColor;
              ctx.lineWidth = lw * seg.widthScale;
              ctx.setLineDash([segLen, gapLen]);
              ctx.lineDashOffset = progress.mul(-perimeter).add(baseOffset);
              ctx.stroke();
            }
          }
          ctx.setLineDash([]);
          ctx.restore();
        }}
      />
    </View>
  );
}

export default BorderBeam;
