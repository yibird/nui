import { Animated, Canvas, cleanup, computed, createAnimatedValue, effect, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef } from "nsh";
import { EASE_OUT_QUINT } from "../_constant/motion";
import { isArray, isFunc, isNumber, isObject, isPlainObject, isString } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { CheckCircleFilled, Check, CloseCircleFilled, Close } from "../_icons";
import type { ProgressType, ProgressStatus, GapPosition, ProgressGradient, ProgressSemanticClassNames, ProgressSemanticStyles, ProgressProps } from "./types";

export type { ProgressType, ProgressStatus, ProgressSize, GapPlacement, GapPosition, StringGradients, FromToGradients, ProgressGradient, SuccessProps, PercentPositionType, ProgressSemanticClassNames, ProgressSemanticStyles, ProgressClassNamesType, ProgressStylesType, ProgressProps } from "./types";

interface ParsedStop {
  offset: number;
  color: string;
}

function isGradientObject(color: ProgressProps["strokeColor"]): color is ProgressGradient {
  return isPlainObject(color);
}

function parseGradientStops(grad: ProgressGradient): ParsedStop[] {
  const g = grad as Record<string, string | undefined>;
  if (isString(g.from) && isString(g.to)) {
    return [
      { offset: 0, color: g.from },
      { offset: 1, color: g.to },
    ];
  }
  const stops: ParsedStop[] = [];
  for (const key of Object.keys(g)) {
    if (key === "direction") continue;
    const val = g[key];
    if (!isString(val)) continue;
    const num = parseFloat(key.replace("%", ""));
    if (Number.isFinite(num)) {
      stops.push({ offset: clamp(num / 100, 0, 1), color: val });
    }
  }
  stops.sort((a, b) => a.offset - b.offset);
  return stops;
}

function getSolidStrokeColor(
  strokeColor: ProgressProps["strokeColor"],
  status: ProgressStatus,
  token: ReturnType<ReturnType<typeof useToken>["token"]>,
): string {
  if (isString(strokeColor)) return strokeColor;
  if (isArray(strokeColor) && strokeColor.length > 0) return strokeColor[strokeColor.length - 1]!;
  if (isGradientObject(strokeColor)) {
    const stops = parseGradientStops(strokeColor);
    if (stops.length > 0) return stops[stops.length - 1]!.color;
  }
  if (status === "exception") return token.colorError;
  if (status === "success") return token.colorSuccess;
  return token.colorInfo;
}

function resolveGapPosition(props: ProgressProps, isRtl = false): GapPosition {
  if (props.gapPosition) return props.gapPosition;
  if (props.gapPlacement === "start") return isRtl ? "right" : "left";
  if (props.gapPlacement === "end") return isRtl ? "left" : "right";
  if (props.gapPlacement === "top") return "top";
  if (props.gapPlacement === "bottom") return "bottom";
  return props.type === "dashboard" ? "bottom" : "top";
}

export function Progress(props: ProgressProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const sem = computed((): { classes: ProgressSemanticClassNames; styles: ProgressSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: isFunc(props.styles) ? props.styles({ props }) : (props.styles ?? {}),
  }));

  const type = (): ProgressType => props.type ?? "line";
  const rawPercent = () => clamp(props.percent ?? 0, 0, 100);
  const successPercent = () => (props.success?.percent !== undefined ? clamp(props.success.percent, 0, 100) : 0);
  const trackWrapRef = signal<ViewRef | null>(null);
  const displayPercent = signal(rawPercent());
  let prevPct = rawPercent();
  let pctMounted = false;
  let arcRaf: number | null = null;
  effect(() => {
    const next = rawPercent();
    if (arcRaf !== null) {
      cancelAnimationFrame(arcRaf);
      arcRaf = null;
    }
    if (!pctMounted || token().motion === false || Math.abs(next - prevPct) < 0.01) {
      pctMounted = true;
      prevPct = next;
      displayPercent.set(next);
      return;
    }
    trackWrapRef()?.animateLayout?.({
      type: "bezier",
      bezier: [0.78, 0.14, 0.15, 0.86],
      duration: 300,
    });
    const startVal = prevPct;
    prevPct = next;
    const startTs = performance.now();
    const tick = (now: number) => {
      const t = clamp((now - startTs) / 300, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      displayPercent.set(startVal + (next - startVal) * eased);
      if (t < 1) {
        arcRaf = requestAnimationFrame(tick);
      } else {
        arcRaf = null;
        displayPercent.set(next);
      }
    };
    arcRaf = requestAnimationFrame(tick);
  });
  cleanup(() => {
    if (arcRaf !== null) cancelAnimationFrame(arcRaf);
  });

  const status = (): ProgressStatus => {
    if (props.status) return props.status;
    if (rawPercent() >= 100 || successPercent() >= 100) return "success";
    return "normal";
  };

  const showInfo = () => (props.showInfo === undefined ? true : Boolean(props.showInfo));
  const railColor = () => props.railColor ?? props.trailColor ?? token().colorFillSecondary;
  const lineCap = () => props.strokeLinecap ?? "round";
  const isSmall = () => props.size === "small";

  const activeShimmerX = createAnimatedValue(0);
  let shimmerLoop: ReturnType<typeof Animated.loop> | undefined;
  effect(() => {
    const isActiveLine = type() === "line" && status() === "active" && !props.steps && token().motion !== false;
    if (shimmerLoop) {
      shimmerLoop.stop();
      shimmerLoop = undefined;
    }
    if (isActiveLine) {
      activeShimmerX.set(0);
      shimmerLoop = Animated.loop(
        Animated.timing(activeShimmerX, {
          toValue: 1,
          duration: 2400,
          easing: EASE_OUT_QUINT,
        }),
      );
      shimmerLoop.start();
    }
  });
  cleanup(() => {
    shimmerLoop?.stop();
  });

  const resolvedCircleSize = () => {
    if (isNumber(props.size)) return props.size;
    if (isPlainObject(props.size)) {
      return props.size.width ?? props.size.height ?? 120;
    }
    if (isArray(props.size)) {
      const w = isNumber(props.size[0]) ? props.size[0] : parseFloat(String(props.size[0]));
      return Number.isFinite(w) ? w : 120;
    }
    if (props.width !== undefined) return props.width;
    if (props.size === "small") return 80;
    return 120;
  };

  const resolvedLineSize = (): { width?: number | `${number}%`; height: number } => {
    if (isNumber(props.size)) {
      return { width: "100%", height: props.strokeWidth ?? props.size };
    }
    if (isArray(props.size)) {
      return {
        width: parseSize(props.size[0], "100%"),
        height: props.strokeWidth ?? props.size[1],
      };
    }
    if (isObject(props.size)) {
      return {
        width: props.size.width ?? "100%",
        height: props.strokeWidth ?? props.size.height ?? 8,
      };
    }
    return {
      width: "100%",
      height: props.strokeWidth ?? (isSmall() ? 6 : 8),
    };
  };

  const renderInfoNode = (isCircle: boolean, isInner = false): JSX.Element => {
    if (!showInfo()) return null;
    const t = token();
    const s = status();
    const pct = rawPercent();
    const sPct = successPercent();

    if (props.format) {
      const formatted = props.format(pct, sPct);
      return renderNode(
        formatted,
        mergeStyles(
          {
            color: isInner ? t.colorWhite : t.colorText,
            fontSize: isCircle ? Math.max(12, Math.round(resolvedCircleSize() * 0.2)) : isSmall() ? t.fontSizeSM : t.fontSize,
            textAlign: "center",
          },
          sem().styles.indicator as StyleProp<TextStyle>,
        ),
        sem().classes.indicator,
      );
    }

    if (s === "exception") {
      const sz = isCircle ? Math.max(16, Math.round(resolvedCircleSize() * 0.28)) : isSmall() ? 12 : 14;
      const col = isInner ? t.colorWhite : t.colorError;
      return isCircle ? <Close size={sz} color={col} /> : <CloseCircleFilled size={sz} color={col} />;
    }

    if (s === "success") {
      const sz = isCircle ? Math.max(16, Math.round(resolvedCircleSize() * 0.28)) : isSmall() ? 12 : 14;
      const col = isInner ? t.colorWhite : t.colorSuccess;
      return isCircle ? <Check size={sz} color={col} /> : <CheckCircleFilled size={sz} color={col} />;
    }

    return renderNode(
      `${Math.round(pct)}%`,
      mergeStyles(
        {
          color: isInner ? t.colorWhite : t.colorText,
          fontSize: isCircle ? Math.max(12, Math.round(resolvedCircleSize() * 0.2)) : isSmall() ? t.fontSizeSM : t.fontSize,
          textAlign: "center",
        },
        sem().styles.indicator as StyleProp<TextStyle>,
      ),
      sem().classes.indicator,
    );
  };

  // Line with steps
  const renderStepsLine = (): JSX.Element => {
    const stepCfg = () => (isNumber(props.steps) ? { count: props.steps, gap: 2 } : props.steps!);
    const count = () => Math.max(1, stepCfg().count);
    const gap = () => stepCfg().gap ?? 2;
    const roundFn = () => props.rounding ?? Math.round;
    const current = () => roundFn()((count() * rawPercent()) / 100);
    const successCount = () => roundFn()((count() * successPercent()) / 100);
    const h = () => resolvedLineSize().height;
    const solidColor = () => getSolidStrokeColor(props.strokeColor, status(), token());
    const indices = computed(() => Array.from({ length: count() }, (_, i) => i));

    const stepColor = (idx: number) => {
      if (idx < successCount()) return props.success?.strokeColor ?? token().colorSuccess;
      if (idx < current()) {
        if (isArray(props.strokeColor)) return props.strokeColor[idx] ?? solidColor();
        return solidColor();
      }
      return railColor();
    };

    const stepItemWidth = () => {
      if (isArray(props.size) && props.size[0] !== undefined) {
        return parseSize(props.size[0], isSmall() ? 2 : 14);
      }
      if (isPlainObject(props.size) && props.size.width !== undefined) {
        return parseSize(props.size.width, isSmall() ? 2 : 14);
      }
      return isSmall() ? 2 : 14;
    };

    return (
      <View
        role="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(rawPercent()) }}
        class={cx(props.class, props.rootClass, sem().classes.root)}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            gap: token().marginXS,
          },
          sem().styles.root,
          props.style,
        )}
      >
        <View
          class={sem().classes.body}
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "center",
              gap: gap(),
            },
            sem().styles.body,
          )}
        >
          <Each of={indices()} key="index">
            {(idx) => (
              <View
                class={sem().classes.rail}
                style={mergeStyles(
                  {
                    width: stepItemWidth(),
                    height: h(),
                    borderRadius: 0,
                    backgroundColor: stepColor(idx()),
                    transitionProperty: "background-color",
                    transitionDuration: token().motion === false ? 0 : 300,
                  },
                  sem().styles.rail,
                )}
              />
            )}
          </Each>
        </View>
        <If when={showInfo()}>
          <View style={{ flexShrink: 0, minWidth: 32, alignItems: "flex-start" }}>
            {renderInfoNode(false)}
          </View>
        </If>
      </View>
    );
  };

  // Standard Line Progress
  const renderLine = (): JSX.Element => {
    if (props.steps) return renderStepsLine();

    const h = () => resolvedLineSize().height;
    const pct = () => rawPercent();
    const sPct = () => successPercent();
    const isInner = () => props.percentPosition?.type === "inner";
    const posAlign = () => props.percentPosition?.align ?? "end";
    const solidColor = () => getSolidStrokeColor(props.strokeColor, status(), token());
    const hasGradient = () => isGradientObject(props.strokeColor);
    const barHeight = () => (isInner() ? Math.max(h(), 18) : h());
    const barRadius = () => (lineCap() === "round" ? barHeight() / 2 : 0);

    const trackContent = (
      <View
        ref={(el) => trackWrapRef.set(el)}
        class={sem().classes.rail}
        style={mergeStyles(
          {
            flex: 1,
            height: barHeight(),
            borderRadius: barRadius(),
            backgroundColor: railColor(),
            overflow: "hidden",
            position: "relative",
            justifyContent: "center",
          },
          sem().styles.rail,
        )}
      >
        <If when={sPct() > 0 && !isInner()}>
          <View
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: `${sPct()}%`,
              borderRadius: barRadius(),
              backgroundColor: props.success?.strokeColor ?? token().colorSuccess,
              zIndex: 1,
            }}
          />
        </If>

          <View
            class={sem().classes.track}
            style={mergeStyles(
              {
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                width: `${pct()}%`,
                borderRadius: barRadius(),
                backgroundColor: pct() > 0 ? (hasGradient() ? undefined : solidColor()) : "transparent",
                overflow: "hidden",
                justifyContent: "center",
                alignItems:
                  posAlign() === "start" ? "flex-start" : posAlign() === "center" ? "center" : "flex-end",
                paddingHorizontal: isInner() && pct() > 0 ? 6 : 0,
                transitionProperty: "background-color",
                transitionDuration: token().motion === false ? 0 : 300,
                transitionTimingFunction: "cubic-bezier(0.78, 0.14, 0.15, 0.86)",
              },
              sem().styles.track,
            )}
          >
            <If when={hasGradient()}>
              <Canvas
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  pointerEvents: "none",
                }}
                draw={(cx, sz) => {
                  if (sz.width <= 0 || sz.height <= 0) return;
                  const g = props.strokeColor as ProgressGradient;
                  const stops = parseGradientStops(g);
                  const dir = (g.direction ?? "to right").trim().toLowerCase();
                  let x0 = 0;
                  let y0 = 0;
                  let x1 = sz.width;
                  let y1 = 0;
                  if (dir === "to left" || dir === "270deg" || dir === "-90deg") {
                    x0 = sz.width;
                    x1 = 0;
                  } else if (dir === "to bottom" || dir === "180deg") {
                    x1 = 0;
                    y1 = sz.height;
                  } else if (dir === "to top" || dir === "0deg") {
                    x1 = 0;
                    y0 = sz.height;
                    y1 = 0;
                  }
                  const grad = cx.createLinearGradient(x0, y0, x1, y1);
                  for (const stop of stops) {
                    grad.addColorStop(stop.offset, stop.color);
                  }
                  cx.fillStyle = grad;
                  cx.fillRect(0, 0, sz.width, sz.height);
                }}
              />
            </If>
            <If when={sPct() > 0 && isInner()}>
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: `${Math.min(100, (sPct() / Math.max(pct(), 1)) * 100)}%`,
                  borderRadius: barRadius(),
                  backgroundColor: props.success?.strokeColor ?? token().colorSuccess,
                  pointerEvents: "none",
                }}
              />
            </If>
            <If when={status() === "active" && pct() > 0 && token().motion !== false}>
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: "rgba(255,255,255,0.3)",
                  opacity: activeShimmerX.interpolate({
                    inputRange: [0, 0.2, 0.7, 1],
                    outputRange: [0.1, 0.5, 0.12, 0],
                  }),
                  transform: [
                    {
                      scaleX: activeShimmerX.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.15, 1],
                      }),
                    },
                  ],
                  transformOrigin: "left center",
                  pointerEvents: "none",
                }}
              />
            </If>
            <If when={isInner() && showInfo() && pct() > 0}>
              {renderInfoNode(false, true)}
            </If>
          </View>
        <If when={isInner() && showInfo() && pct() === 0}>
          <View style={{ paddingHorizontal: 6, alignItems: "flex-start" }}>
            {renderInfoNode(false, false)}
          </View>
        </If>
      </View>
    );

    const outerVertical = () => !isInner() && posAlign() === "center";
    const infoFirst = () => !isInner() && posAlign() === "start";

    return (
      <View
        role="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(rawPercent()) }}
        class={cx(
          props.class,
          props.rootClass,
          sem().classes.root,
        )}
        style={mergeStyles(
          {
            width: resolvedLineSize().width,
            flexDirection: outerVertical() ? "column" : "row",
            alignItems: "center",
            gap: token().marginXS,
          },
          sem().styles.root,
          props.style,
        )}
      >
        <If when={infoFirst() && showInfo()}>
          <View style={{ flexShrink: 0 }}>{renderInfoNode(false)}</View>
        </If>

        <View
          class={sem().classes.body}
          style={mergeStyles(
            {
              flex: outerVertical() ? undefined : 1,
              width: outerVertical() ? "100%" : undefined,
              flexDirection: "row",
              alignItems: "center",
            },
            sem().styles.body,
          )}
        >
          {trackContent}
        </View>

        <If when={!isInner() && !infoFirst() && showInfo()}>
          <View style={{ flexShrink: 0, minWidth: 32, alignItems: outerVertical() ? "center" : "flex-start" }}>
            {renderInfoNode(false)}
          </View>
        </If>
      </View>
    );
  };

  // Circle & Dashboard Progress via anti-aliased Canvas
  const renderCircular = (): JSX.Element => {
    const dim = () => resolvedCircleSize();
    const lw = () =>
      props.strokeWidth ??
      (isArray(props.size) && isNumber(props.size[1]) ? props.size[1] : undefined) ??
      Math.max(4, Math.round(dim() * 0.06));
    const isDashboard = () => type() === "dashboard";
    const gapDeg = () => clamp(props.gapDegree ?? (isDashboard() ? 75 : 0), 0, 295);
    const gapRad = () => (gapDeg() * Math.PI) / 180;
    const baseAngle = () => {
      const gapPos = resolveGapPosition(props, cfg.direction() === "rtl");
      return gapPos === "bottom"
        ? Math.PI / 2
        : gapPos === "left"
          ? Math.PI
          : gapPos === "right"
            ? 0
            : -Math.PI / 2;
    };
    const startAngle = () => baseAngle() + gapRad() / 2;
    const fullSweep = () => Math.PI * 2 - gapRad();

    const strokeStyleColor = () => getSolidStrokeColor(props.strokeColor, status(), token());

    return (
      <View
        role="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(rawPercent()) }}
        class={cx(
          props.class,
          props.rootClass,
          sem().classes.root,
        )}
        style={mergeStyles(
          {
            width: dim(),
            height: dim(),
            position: "relative",
            alignItems: "center",
            justifyContent: "center",
          },
          sem().styles.root,
          props.style,
        )}
      >
        <Canvas
          class={sem().classes.body}
          style={mergeStyles({ width: dim(), height: dim() }, sem().styles.body)}
          draw={(cx, sz) => {
            const w = sz.width;
            const h = sz.height;
            if (w <= 0 || h <= 0) return;
            const curLw = lw();
            const curStart = startAngle();
            const curSweep = fullSweep();
            const cxMid = w / 2;
            const cyMid = h / 2;
            const r = Math.max(2, Math.min(w, h) / 2 - curLw / 2 - 1);
            const pct = displayPercent();
            const sPct = successPercent();
            const cap = lineCap();

            cx.clearRect(0, 0, w, h);

            // Step-segmented circle/dashboard
            if (props.steps) {
              const stepCfg = isNumber(props.steps) ? { count: props.steps, gap: 2 } : props.steps;
              const count = Math.max(1, stepCfg.count);
              const gapArc = ((stepCfg.gap ?? 2) * Math.PI) / 180;
              const gapCount = gapDeg() > 0 ? Math.max(0, count - 1) : count;
              const segSweep = Math.max(0.01, (curSweep - gapArc * gapCount) / count);
              const current = (props.rounding ?? Math.round)((count * pct) / 100);
              const sCount = (props.rounding ?? Math.round)((count * sPct) / 100);

              for (let i = 0; i < count; i++) {
                const a0 = curStart + i * (segSweep + gapArc);
                const a1 = a0 + segSweep;
                cx.beginPath();
                cx.arc(cxMid, cyMid, r, a0, a1);
                cx.lineWidth = curLw;
                cx.lineCap = "butt";
                if (i < sCount) {
                  cx.strokeStyle = props.success?.strokeColor ?? token().colorSuccess;
                } else if (i < current) {
                  cx.strokeStyle = isArray(props.strokeColor)
                    ? props.strokeColor[i] ?? strokeStyleColor()
                    : strokeStyleColor();
                } else {
                  cx.strokeStyle = railColor();
                }
                cx.stroke();
              }
              return;
            }

            // Rail arc
            cx.beginPath();
            cx.arc(cxMid, cyMid, r, curStart, curStart + curSweep);
            cx.strokeStyle = railColor();
            cx.lineWidth = curLw;
            cx.lineCap = cap;
            cx.stroke();

            // Primary progress arc
            if (pct > 0) {
              const endAngle = curStart + (curSweep * pct) / 100;
              cx.beginPath();
              cx.arc(cxMid, cyMid, r, curStart, endAngle);
              cx.lineWidth = curLw;
              cx.lineCap = cap;

              if (isGradientObject(props.strokeColor)) {
                const stops = parseGradientStops(props.strokeColor);
                const grad = cx.createLinearGradient(0, 0, w, h);
                for (const stop of stops) {
                  grad.addColorStop(stop.offset, stop.color);
                }
                cx.strokeStyle = grad;
              } else {
                cx.strokeStyle = strokeStyleColor();
              }
              cx.stroke();
            }

            // Success arc
            if (sPct > 0) {
              const sEnd = curStart + (curSweep * sPct) / 100;
              cx.beginPath();
              cx.arc(cxMid, cyMid, r, curStart, sEnd);
              cx.strokeStyle = props.success?.strokeColor ?? token().colorSuccess;
              cx.lineWidth = curLw;
              cx.lineCap = cap;
              cx.stroke();
            }
          }}
        />

        <If when={showInfo()}>
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: lw() + 4,
              pointerEvents: "none",
            }}
          >
            {renderInfoNode(true)}
          </View>
        </If>
      </View>
    );
  };

  return <If when={type() === "line"} else={renderCircular()}>{renderLine()}</If>;
}

export default Progress;
