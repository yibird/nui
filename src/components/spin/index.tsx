import { Animated, Canvas, cleanup, createAnimatedValue, Easing, effect, Overlay, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, type SizeType } from "../config-provider";

export interface SpinSemanticClassNames {
  root?: string;
  section?: string;
  indicator?: string;
  description?: string;
  container?: string;
  /** @deprecated Please use `description` instead */
  tip?: string;
  /** @deprecated Please use `root` instead */
  mask?: string;
}

export interface SpinSemanticStyles {
  root?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  indicator?: StyleProp<ViewStyle>;
  description?: StyleProp<TextStyle>;
  container?: StyleProp<ViewStyle>;
  /** @deprecated Please use `description` instead */
  tip?: StyleProp<TextStyle>;
  /** @deprecated Please use `root` instead */
  mask?: StyleProp<ViewStyle>;
}

export type SpinClassNamesType = SemanticClassNamesType<SpinProps, keyof SpinSemanticClassNames>;
export type SpinStylesType = SpinSemanticStyles | ((info: { props: SpinProps }) => SpinSemanticStyles);

export interface SpinProps {
  /** Whether Spin is spinning */
  spinning?: boolean;
  /** Size of Spin */
  size?: SizeType | "default";
  /** @deprecated Please use `description` instead */
  tip?: JSX.Element;
  /** Customize description content */
  description?: JSX.Element;
  /** Specifies a delay in milliseconds for loading state */
  delay?: number;
  /** @deprecated Please use `classes.root` instead */
  wrapperClassName?: string;
  /** Custom spinning indicator */
  indicator?: JSX.Element;
  /** Display a full-screen backdrop with the Spin component */
  fullscreen?: boolean;
  /** Progress percentage (0-100) or `"auto"` for a Canvas progress ring */
  percent?: number | "auto";
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SpinClassNamesType;
  styles?: SpinStylesType;
  children?: JSX.Element;
}

const defaultIndicatorSignal = signal<JSX.Element | undefined>(undefined);

function DefaultDotsIndicator(props: { size: number; color: string }): JSX.Element {
  const dotOpacity0 = createAnimatedValue(1);
  const dotOpacity1 = createAnimatedValue(0.35);
  const dotOpacity2 = createAnimatedValue(0.55);
  const dotOpacity3 = createAnimatedValue(0.75);
  const dots = [dotOpacity0, dotOpacity1, dotOpacity2, dotOpacity3];

  const loops = dots.map((val, idx) => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(val, { toValue: 1, duration: 500, easing: "easeInOut" }),
        Animated.timing(val, { toValue: 0.3, duration: 500, easing: "easeInOut" }),
      ]),
    );
    const timer = setTimeout(() => anim.start(), idx * 250);
    return { anim, timer };
  });

  cleanup(() => {
    for (const l of loops) {
      clearTimeout(l.timer);
      l.anim.stop();
    }
  });

  const dotSize = () => Math.max(4, Math.round((props.size - 4) * 0.42));

  return (
    <View
      style={{
        width: props.size,
        height: props.size,
        position: "relative",
        animationName: "spin",
        animationDuration: 1200,
        animationTimingFunction: "linear",
        animationIterationCount: "infinite",
      }}
    >
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: dotSize(),
          height: dotSize(),
          borderRadius: dotSize() / 2,
          backgroundColor: props.color,
          opacity: dotOpacity0,
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: dotSize(),
          height: dotSize(),
          borderRadius: dotSize() / 2,
          backgroundColor: props.color,
          opacity: dotOpacity1,
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: dotSize(),
          height: dotSize(),
          borderRadius: dotSize() / 2,
          backgroundColor: props.color,
          opacity: dotOpacity2,
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: dotSize(),
          height: dotSize(),
          borderRadius: dotSize() / 2,
          backgroundColor: props.color,
          opacity: dotOpacity3,
        }}
      />
    </View>
  );
}

function PercentRingIndicator(props: { size: number; percent: number; color: string; trackColor: string }): JSX.Element {
  const strokeWidth = () => Math.max(2, Math.round(props.size * 0.14));

  return (
    <Canvas
      style={{ width: props.size, height: props.size }}
      draw={(cx, sz) => {
        const w = sz.width;
        const h = sz.height;
        if (w <= 0 || h <= 0) return;
        const lw = strokeWidth();
        const r = Math.max(2, Math.min(w, h) / 2 - lw / 2 - 1);
        const cxMid = w / 2;
        const cyMid = h / 2;
        const pct = clamp(props.percent, 0, 100);

        cx.clearRect(0, 0, w, h);

        // Background track ring
        cx.beginPath();
        cx.arc(cxMid, cyMid, r, 0, Math.PI * 2);
        cx.strokeStyle = props.trackColor;
        cx.lineWidth = lw;
        cx.stroke();

        // Foreground progress arc
        if (pct > 0) {
          const start = -Math.PI / 2;
          const end = start + (Math.PI * 2 * pct) / 100;
          cx.beginPath();
          cx.arc(cxMid, cyMid, r, start, end);
          cx.strokeStyle = props.color;
          cx.lineWidth = lw;
          cx.lineCap = "round";
          cx.stroke();
        }
      }}
    />
  );
}

function SpinComponent(props: SpinProps): JSX.Element {
  const { token } = useToken();
  const sem = (): { classes: SpinSemanticClassNames; styles: SpinSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  });

  const rawSpinning = () => (props.spinning === undefined ? true : Boolean(props.spinning));
  const shouldSpin = signal(props.delay && props.delay > 0 ? false : rawSpinning());
  const autoPercent = signal(0);

  let delayTimer: number | undefined;
  effect(() => {
    const active = rawSpinning();
    const delay = props.delay ?? 0;
    if (delayTimer !== undefined) {
      clearTimeout(delayTimer);
      delayTimer = undefined;
    }
    if (active && delay > 0) {
      delayTimer = setTimeout(() => {
        shouldSpin.set(true);
        delayTimer = undefined;
      }, delay);
    } else {
      shouldSpin.set(active);
    }
  });

  let autoTimer: number | undefined;
  effect(() => {
    const isAuto = props.percent === "auto" && shouldSpin();
    if (autoTimer !== undefined) {
      clearInterval(autoTimer);
      autoTimer = undefined;
    }
    if (isAuto) {
      autoPercent.set(12);
      autoTimer = setInterval(() => {
        autoPercent.update((prev) => {
          if (prev >= 99) return 99;
          const step = Math.max(1, (100 - prev) * 0.14);
          return Math.min(99, prev + step);
        });
      }, 200);
    } else {
      autoPercent.set(0);
    }
  });

  cleanup(() => {
    if (delayTimer !== undefined) clearTimeout(delayTimer);
    if (autoTimer !== undefined) clearInterval(autoTimer);
  });

  const dotSize = () => {
    const s = props.size === "default" ? "middle" : normalizeSize(props.size);
    if (s === "small") return 14;
    if (s === "large") return 32;
    return 20;
  };

  const labelNode = () => (props.description !== undefined ? props.description : props.tip);
  const resolvedPercent = () => (props.percent === "auto" ? autoPercent() : props.percent);
  const hasChildren = () =>
    props.children !== undefined && props.children !== null && props.children !== false;

  const renderIndicator = (color: string, trackColor: string): JSX.Element => {
    const custom = props.indicator ?? defaultIndicatorSignal();
    if (custom !== undefined && custom !== null) {
      return renderNode(custom, { fontSize: dotSize(), color });
    }
    const pct = resolvedPercent();
    if (pct !== undefined && typeof pct === "number") {
      return <PercentRingIndicator size={Math.max(18, dotSize() + 4)} percent={pct} color={color} trackColor={trackColor} />;
    }
    return <DefaultDotsIndicator size={dotSize()} color={color} />;
  };

  const renderSpinnerSection = (isFullscreen: boolean): JSX.Element => {
    const t = token();
    const color = isFullscreen ? t.colorWhite : t.colorPrimary;
    const trackColor = isFullscreen ? "rgba(255,255,255,0.28)" : t.colorFillSecondary;
    const labelColor = isFullscreen ? t.colorWhite : t.colorPrimary;

    return (
      <View
        class={sem().classes.section}
        style={mergeStyles(
          {
            alignItems: "center",
            justifyContent: "center",
            gap: token().marginXS,
          },
          sem().styles.section,
        )}
      >
        <View
          class={sem().classes.indicator}
          style={mergeStyles(
            {
              alignItems: "center",
              justifyContent: "center",
            },
            sem().styles.indicator,
          )}
        >
          {renderIndicator(color, trackColor)}
        </View>
        <If when={labelNode() !== undefined && labelNode() !== null && labelNode() !== false}>
          {renderNode(
            labelNode(),
            mergeStyles(
              {
                color: labelColor,
                fontSize: token().fontSize,
                lineHeight: Math.round(token().fontSize * token().lineHeight),
                textAlign: "center",
              },
              sem().styles.tip as StyleProp<TextStyle>,
              sem().styles.description as StyleProp<TextStyle>,
            ),
            cx(sem().classes.description, sem().classes.tip),
          )}
        </If>
      </View>
    );
  };

  return (
    <If
      when={!props.fullscreen}
      else={
        <If when={shouldSpin()}>
          <Overlay
            style={{
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1080,
            }}
          >
            <View
              class={cx(
                props.class,
                props.rootClass,
                sem().classes.root,
                sem().classes.mask,
              )}
              style={mergeStyles(
                {
                  flex: 1,
                  width: "100%",
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: token().colorBgMask,
                },
                sem().styles.mask,
                sem().styles.root,
                props.style,
              )}
            >
              {renderSpinnerSection(true)}
            </View>
          </Overlay>
        </If>
      }
    >
      <If
        when={hasChildren()}
        else={
          <If when={shouldSpin()}>
            <View
              class={cx(
                props.class,
                props.rootClass,
                sem().classes.root,
              )}
              style={mergeStyles(
                {
                  alignItems: "center",
                  justifyContent: "center",
                },
                sem().styles.root,
                props.style,
              )}
            >
              {renderSpinnerSection(false)}
            </View>
          </If>
        }
      >
        <View
          class={cx(
            props.wrapperClassName,
            props.class,
            props.rootClass,
            sem().classes.root,
          )}
          style={mergeStyles({ position: "relative" }, sem().styles.root, props.style)}
        >
          <View
            class={sem().classes.container}
            style={mergeStyles(
              {
                opacity: shouldSpin() ? 0.5 : 1,
                pointerEvents: shouldSpin() ? "none" : "auto",
              },
              sem().styles.container,
            )}
          >
            {props.children}
          </View>
          <If when={shouldSpin()}>
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              {renderSpinnerSection(false)}
            </View>
          </If>
        </View>
      </If>
    </If>
  );
}

export const Spin = Object.assign(SpinComponent, {
  setDefaultIndicator(indicator: JSX.Element) {
    defaultIndicatorSignal.set(indicator);
  },
});

export default Spin;
