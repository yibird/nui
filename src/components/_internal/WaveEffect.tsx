import { Animated, batch, Canvas, cleanup, createAnimatedValue, signal } from "nsh";
import type { CanvasNumber, JSX } from "nsh";
import { parseColorToRgb, useToken } from "../../theme";
import { EASE_OUT_CIRC } from "../_constant/motion";
import { useConfig } from "../config-provider";

function isValidWaveColor(raw: string | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === "transparent" || trimmed === "none") return false;
  if (trimmed === "#fff" || trimmed === "#ffffff" || trimmed === "#000" || trimmed === "#000000") {
    return false;
  }
  const rgb = parseColorToRgb(trimmed);
  if (rgb.a <= 0) return false;
  if (rgb.r === rgb.g && rgb.g === rgb.b) return false;
  return true;
}

const WAVE_SPREAD = 6;
const WAVE_PAD = 8;
const WAVE_INITIAL_OPACITY = 0.2;
const WAVE_SPREAD_DURATION = 400;
const WAVE_FADE_DURATION = 600;

export interface WaveViewOptions {
  borderRadius?: number;
  borderRadii?: [number, number, number, number];
  borderWidth?: number;
}

export interface WaveController {
  trigger: (color?: string) => void;
  view: (options: WaveViewOptions) => JSX.Element;
}

/**
 * Reusable Ant Design click-wave overlay controller powered by NSH Canvas + Animated.
 * Automatically respects `ConfigProvider.wave.disabled` and `token.motion === false`.
 */
export function useWave(): WaveController {
  const cfg = useConfig();
  const { token } = useToken();
  const active = signal(false);
  const color = signal("");
  const progress = createAnimatedValue(0);
  const opacity = createAnimatedValue(0);
  let runId = 0;
  let anim: { stop: () => void } | null = null;

  cleanup(() => {
    runId += 1;
    anim?.stop();
    anim = null;
  });

  const trigger = (waveColor?: string) => {
    if (cfg.wave()?.disabled || token().motion === false) return;
    const candidate = isValidWaveColor(waveColor) ? waveColor! : token().colorPrimary;
    const trimmed = candidate?.trim().toLowerCase();
    if (!trimmed || trimmed === "transparent" || trimmed === "none") return;
    runId += 1;
    const curRun = runId;
    anim?.stop();
    batch(() => {
      color.set(candidate);
      progress.set(0);
      opacity.set(WAVE_INITIAL_OPACITY);
      active.set(true);
    });
    const nextAnim = Animated.parallel([
      Animated.timing(progress, {
        toValue: 1,
        duration: WAVE_SPREAD_DURATION,
        easing: EASE_OUT_CIRC,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: WAVE_FADE_DURATION,
        easing: EASE_OUT_CIRC,
      }),
    ]);
    anim = nextAnim;
    nextAnim.start(({ finished }) => {
      if (finished && curRun === runId) {
        anim = null;
        active.set(false);
      }
    });
  };

  const view = (options: WaveViewOptions): JSX.Element => (
    <If when={active()}>
      <Canvas
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={{
          position: "absolute",
          top: -(WAVE_PAD + (options.borderWidth ?? 0)),
          left: -(WAVE_PAD + (options.borderWidth ?? 0)),
          right: -(WAVE_PAD + (options.borderWidth ?? 0)),
          bottom: -(WAVE_PAD + (options.borderWidth ?? 0)),
          opacity,
          pointerEvents: "none",
        }}
        draw={(ctx, size) => {
          const boxW = Math.max(0, size.width - WAVE_PAD * 2);
          const boxH = Math.max(0, size.height - WAVE_PAD * 2);
          if (boxW <= 0 || boxH <= 0) return;
          const maxR = Math.min(boxW, boxH) / 2;
          const clampR = (v: number) => Math.max(0, Math.min(v, maxR));
          const spread = progress.mul(WAVE_SPREAD);
          const half = spread.mul(0.5);
          const [tl, tr, br, bl] = options.borderRadii ?? [
            options.borderRadius ?? 0,
            options.borderRadius ?? 0,
            options.borderRadius ?? 0,
            options.borderRadius ?? 0,
          ];
          const rTL = clampR(tl);
          const rTR = clampR(tr);
          const rBR = clampR(br);
          const rBL = clampR(bl);
          const radii: CanvasNumber[] = [
            rTL > 0 ? half.add(rTL) : 0,
            rTR > 0 ? half.add(rTR) : 0,
            rBR > 0 ? half.add(rBR) : 0,
            rBL > 0 ? half.add(rBL) : 0,
          ];
          ctx.beginPath();
          ctx.roundRect(
            half.mul(-1).add(WAVE_PAD),
            half.mul(-1).add(WAVE_PAD),
            spread.add(boxW),
            spread.add(boxH),
            radii,
          );
          ctx.strokeStyle = color();
          ctx.lineWidth = spread;
          ctx.lineJoin = "miter";
          ctx.stroke();
        }}
      />
    </If>
  );

  return { trigger, view };
}
