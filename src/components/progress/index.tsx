import { Animated, Canvas, cleanup, createAnimatedValue, Easing, effect, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { clamp, cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { Icon } from "../icon";

export type ProgressType = "line" | "circle" | "dashboard";
export type ProgressStatus = "normal" | "exception" | "active" | "success";
export type ProgressSize = "small" | "medium" | "default";
export type GapPlacement = "top" | "bottom" | "start" | "end";
export type GapPosition = "top" | "bottom" | "left" | "right";
export type StringGradients = Record<string, string>;

export interface FromToGradients {
  from: string;
  to: string;
}

export type ProgressGradient = { direction?: string } & (StringGradients | FromToGradients);

export interface SuccessProps {
  percent?: number;
  strokeColor?: string;
}

export interface PercentPositionType {
  align?: "start" | "center" | "end";
  type?: "inner" | "outer";
}

export interface ProgressSemanticClassNames {
  root?: string;
  body?: string;
  rail?: string;
  track?: string;
  indicator?: string;
}

export interface ProgressSemanticStyles {
  root?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
  rail?: StyleProp<ViewStyle>;
  track?: StyleProp<ViewStyle>;
  indicator?: StyleProp<TextStyle>;
}

export type ProgressClassNamesType = SemanticClassNamesType<ProgressProps, keyof ProgressSemanticClassNames>;
export type ProgressStylesType = ProgressSemanticStyles | ((info: { props: ProgressProps }) => ProgressSemanticStyles);

export interface ProgressProps {
  type?: ProgressType;
  percent?: number;
  success?: SuccessProps;
  format?: (percent?: number, successPercent?: number) => JSX.Element;
  status?: ProgressStatus;
  showInfo?: boolean;
  strokeWidth?: number;
  strokeLinecap?: "butt" | "square" | "round";
  strokeColor?: string | string[] | ProgressGradient;
  /** @deprecated Please use `railColor` instead */
  trailColor?: string;
  railColor?: string;
  /** @deprecated Please use `size` instead */
  width?: number;
  size?: number | [number | string, number] | ProgressSize | { width?: number; height?: number };
  steps?: number | { count: number; gap: number };
  gapDegree?: number;
  gapPlacement?: GapPlacement;
  gapPosition?: GapPosition;
  percentPosition?: PercentPositionType;
  rounding?: (step: number) => number;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: ProgressClassNamesType;
  styles?: ProgressStylesType;
}

interface ParsedStop {
  offset: number;
  color: string;
}

function isGradientObject(color: ProgressProps["strokeColor"]): color is ProgressGradient {
  return Boolean(color) && typeof color === "object" && !Array.isArray(color);
}

function parseGradientStops(grad: ProgressGradient): ParsedStop[] {
  const g = grad as Record<string, string | undefined>;
  if (typeof g.from === "string" && typeof g.to === "string") {
    return [
      { offset: 0, color: g.from },
      { offset: 1, color: g.to },
    ];
  }
  const stops: ParsedStop[] = [];
  for (const key of Object.keys(g)) {
    if (key === "direction") continue;
    const val = g[key];
    if (typeof val !== "string") continue;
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
  if (typeof strokeColor === "string") return strokeColor;
  if (Array.isArray(strokeColor) && strokeColor.length > 0) return strokeColor[strokeColor.length - 1]!;
  if (isGradientObject(strokeColor)) {
    const stops = parseGradientStops(strokeColor);
    if (stops.length > 0) return stops[stops.length - 1]!.color;
  }
  if (status === "exception") return token.colorError;
  if (status === "success") return token.colorSuccess;
  return token.colorInfo;
}

function resolveGapPosition(props: ProgressProps): GapPosition {
  if (props.gapPosition) return props.gapPosition;
  if (props.gapPlacement === "start") return "left";
  if (props.gapPlacement === "end") return "right";
  if (props.gapPlacement === "top") return "top";
  if (props.gapPlacement === "bottom") return "bottom";
  return props.type === "dashboard" ? "bottom" : "top";
}

export function Progress(props: ProgressProps): JSX.Element {
  const { token } = useToken();
  const sem = (): { classes: ProgressSemanticClassNames; styles: ProgressSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  });

  const type = (): ProgressType => props.type ?? "line";
  const rawPercent = () => clamp(props.percent ?? 0, 0, 100);
  const successPercent = () => (props.success?.percent !== undefined ? clamp(props.success.percent, 0, 100) : 0);

  const status = (): ProgressStatus => {
    if (props.status) return props.status;
    if (rawPercent() >= 100) return "success";
    return "normal";
  };

  const showInfo = () => (props.showInfo === undefined ? true : Boolean(props.showInfo));
  const railColor = () => props.railColor ?? props.trailColor ?? token().colorFillSecondary;
  const lineCap = () => props.strokeLinecap ?? "round";
  const isSmall = () => props.size === "small";

  const activeShimmerX = createAnimatedValue(0);
  let shimmerLoop: ReturnType<typeof Animated.loop> | undefined;
  effect(() => {
    const isActiveLine = type() === "line" && status() === "active" && !props.steps;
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
          easing: Easing.bezier(0.23, 1, 0.32, 1),
        }),
      );
      shimmerLoop.start();
    }
  });
  cleanup(() => {
    shimmerLoop?.stop();
  });

  const resolvedCircleSize = () => {
    if (typeof props.size === "number") return props.size;
    if (props.size && typeof props.size === "object" && !Array.isArray(props.size)) {
      return props.size.width ?? props.size.height ?? 120;
    }
    if (Array.isArray(props.size)) {
      const w = typeof props.size[0] === "number" ? props.size[0] : parseFloat(String(props.size[0]));
      return Number.isFinite(w) ? w : 120;
    }
    if (props.width !== undefined) return props.width;
    if (props.size === "small") return 80;
    return 120;
  };

  const resolvedLineSize = (): { width?: number | `${number}%`; height: number } => {
    if (typeof props.size === "number") {
      return { width: "100%", height: props.strokeWidth ?? props.size };
    }
    if (Array.isArray(props.size)) {
      return {
        width: parseSize(props.size[0], "100%"),
        height: props.strokeWidth ?? props.size[1],
      };
    }
    if (props.size && typeof props.size === "object") {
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
      return (
        <Icon
          name={isCircle ? "close" : "close-circle-filled"}
          size={isCircle ? Math.max(16, Math.round(resolvedCircleSize() * 0.28)) : isSmall() ? 12 : 14}
          color={isInner ? t.colorWhite : t.colorError}
        />
      );
    }

    if (s === "success") {
      return (
        <Icon
          name={isCircle ? "check" : "check-circle-filled"}
          size={isCircle ? Math.max(16, Math.round(resolvedCircleSize() * 0.28)) : isSmall() ? 12 : 14}
          color={isInner ? t.colorWhite : t.colorSuccess}
        />
      );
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
    const stepCfg = typeof props.steps === "number" ? { count: props.steps, gap: 2 } : props.steps!;
    const count = Math.max(1, stepCfg.count);
    const gap = stepCfg.gap ?? 2;
    const roundFn = props.rounding ?? Math.round;
    const current = roundFn((count * rawPercent()) / 100);
    const successCount = roundFn((count * successPercent()) / 100);
    const h = resolvedLineSize().height;
    const solidColor = getSolidStrokeColor(props.strokeColor, status(), token());
    const indices = Array.from({ length: count }, (_, i) => i);

    const stepColor = (idx: number) => {
      if (idx < successCount) return props.success?.strokeColor ?? token().colorSuccess;
      if (idx < current) {
        if (Array.isArray(props.strokeColor)) return props.strokeColor[idx] ?? solidColor;
        return solidColor;
      }
      return railColor();
    };

    return (
      <View
        class={cx(props.class, props.rootClass, sem().classes.root)}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            gap: token().marginXS,
            width: resolvedLineSize().width,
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
              gap,
              flex: 1,
            },
            sem().styles.body,
          )}
        >
          <Each of={indices} key="index">
            {(idx) => (
              <View
                class={sem().classes.rail}
                style={mergeStyles(
                  {
                    width: isSmall() ? 2 : 14,
                    flex: 1,
                    height: h,
                    borderRadius: lineCap() === "round" ? h / 2 : 0,
                    backgroundColor: stepColor(idx()),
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

    const lineSize = resolvedLineSize();
    const h = lineSize.height;
    const pct = rawPercent();
    const sPct = successPercent();
    const isInner = props.percentPosition?.type === "inner";
    const posAlign = props.percentPosition?.align ?? "end";
    const radius = lineCap() === "round" ? h / 2 : 0;
    const solidColor = getSolidStrokeColor(props.strokeColor, status(), token());
    const hasGradient = isGradientObject(props.strokeColor);
    const barHeight = isInner ? Math.max(h, 18) : h;
    const barRadius = lineCap() === "round" ? barHeight / 2 : 0;

    const trackContent = (
      <View
        class={sem().classes.rail}
        style={mergeStyles(
          {
            flex: 1,
            height: barHeight,
            borderRadius: barRadius,
            backgroundColor: railColor(),
            overflow: "hidden",
            position: "relative",
            justifyContent: "center",
          },
          sem().styles.rail,
        )}
      >
        <If when={pct > 0}>
          <View
            class={sem().classes.track}
            style={mergeStyles(
              {
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                width: `${pct}%`,
                borderRadius: barRadius,
                backgroundColor: hasGradient ? undefined : solidColor,
                overflow: "hidden",
                justifyContent: "center",
                alignItems:
                  posAlign === "start" ? "flex-start" : posAlign === "center" ? "center" : "flex-end",
                paddingHorizontal: isInner ? 6 : 0,
              },
              sem().styles.track,
            )}
          >
            <If when={hasGradient}>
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
                  const stops = parseGradientStops(props.strokeColor as ProgressGradient);
                  const grad = cx.createLinearGradient(0, 0, sz.width, 0);
                  for (const stop of stops) {
                    grad.addColorStop(stop.offset, stop.color);
                  }
                  cx.fillStyle = grad;
                  cx.fillRect(0, 0, sz.width, sz.height);
                }}
              />
            </If>
            <If when={status() === "active"}>
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: 0,
                  right: 0,
                  backgroundColor: "rgba(255,255,255,0.3)",
                  opacity: activeShimmerX.interpolate({
                    inputRange: [0, 0.25, 0.7, 1],
                    outputRange: [0.1, 0.45, 0.12, 0],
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
            <If when={isInner && showInfo()}>
              {renderInfoNode(false, true)}
            </If>
          </View>
        </If>

        <If when={sPct > 0}>
          <View
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: `${sPct}%`,
              borderRadius: radius,
              backgroundColor: props.success?.strokeColor ?? token().colorSuccess,
            }}
          />
        </If>
      </View>
    );

    const outerVertical = !isInner && posAlign === "center";
    const infoFirst = !isInner && posAlign === "start";

    return (
      <View
        class={cx(
          props.class,
          props.rootClass,
          sem().classes.root,
        )}
        style={mergeStyles(
          {
            width: lineSize.width,
            flexDirection: outerVertical ? "column" : "row",
            alignItems: "center",
            gap: token().marginXS,
          },
          sem().styles.root,
          props.style,
        )}
      >
        <If when={infoFirst && showInfo()}>
          <View style={{ flexShrink: 0 }}>{renderInfoNode(false)}</View>
        </If>

        <View
          class={sem().classes.body}
          style={mergeStyles(
            {
              flex: outerVertical ? undefined : 1,
              width: outerVertical ? "100%" : undefined,
              flexDirection: "row",
              alignItems: "center",
            },
            sem().styles.body,
          )}
        >
          {trackContent}
        </View>

        <If when={!isInner && !infoFirst && showInfo()}>
          <View style={{ flexShrink: 0, minWidth: 32, alignItems: outerVertical ? "center" : "flex-start" }}>
            {renderInfoNode(false)}
          </View>
        </If>
      </View>
    );
  };

  // Circle & Dashboard Progress via anti-aliased Canvas
  const renderCircular = (): JSX.Element => {
    const dim = resolvedCircleSize();
    const lw = props.strokeWidth ?? Math.max(4, Math.round(dim * 0.06));
    const isDashboard = type() === "dashboard";
    const gapDeg = clamp(props.gapDegree ?? (isDashboard ? 75 : 0), 0, 295);
    const gapRad = (gapDeg * Math.PI) / 180;
    const gapPos = resolveGapPosition(props);
    const baseAngle =
      gapPos === "bottom"
        ? Math.PI / 2
        : gapPos === "left"
          ? Math.PI
          : gapPos === "right"
            ? 0
            : -Math.PI / 2;
    const startAngle = baseAngle + gapRad / 2;
    const fullSweep = Math.PI * 2 - gapRad;

    const strokeStyleColor = () => getSolidStrokeColor(props.strokeColor, status(), token());

    return (
      <View
        class={cx(
          props.class,
          props.rootClass,
          sem().classes.root,
        )}
        style={mergeStyles(
          {
            width: dim,
            height: dim,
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
          style={mergeStyles({ width: dim, height: dim }, sem().styles.body)}
          draw={(cx, sz) => {
            const w = sz.width;
            const h = sz.height;
            if (w <= 0 || h <= 0) return;
            const cxMid = w / 2;
            const cyMid = h / 2;
            const r = Math.max(2, Math.min(w, h) / 2 - lw / 2 - 1);
            const pct = rawPercent();
            const sPct = successPercent();
            const cap = lineCap();

            cx.clearRect(0, 0, w, h);

            // Step-segmented circle/dashboard
            if (props.steps) {
              const stepCfg = typeof props.steps === "number" ? { count: props.steps, gap: 2 } : props.steps;
              const count = Math.max(1, stepCfg.count);
              const gapArc = ((stepCfg.gap ?? 2) * Math.PI) / 180;
              const segSweep = Math.max(0.01, (fullSweep - gapArc * count) / count);
              const current = (props.rounding ?? Math.round)((count * pct) / 100);
              const sCount = (props.rounding ?? Math.round)((count * sPct) / 100);

              for (let i = 0; i < count; i++) {
                const a0 = startAngle + i * (segSweep + gapArc);
                const a1 = a0 + segSweep;
                cx.beginPath();
                cx.arc(cxMid, cyMid, r, a0, a1);
                cx.lineWidth = lw;
                cx.lineCap = "butt";
                if (i < sCount) {
                  cx.strokeStyle = props.success?.strokeColor ?? token().colorSuccess;
                } else if (i < current) {
                  cx.strokeStyle = Array.isArray(props.strokeColor)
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
            cx.arc(cxMid, cyMid, r, startAngle, startAngle + fullSweep);
            cx.strokeStyle = railColor();
            cx.lineWidth = lw;
            cx.lineCap = cap;
            cx.stroke();

            // Primary progress arc
            if (pct > 0) {
              const endAngle = startAngle + (fullSweep * pct) / 100;
              cx.beginPath();
              cx.arc(cxMid, cyMid, r, startAngle, endAngle);
              cx.lineWidth = lw;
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
              const sEnd = startAngle + (fullSweep * sPct) / 100;
              cx.beginPath();
              cx.arc(cxMid, cyMid, r, startAngle, sEnd);
              cx.strokeStyle = props.success?.strokeColor ?? token().colorSuccess;
              cx.lineWidth = lw;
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
              paddingHorizontal: lw + 4,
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
