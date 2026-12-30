import { Animated, batch, cleanup, computed, createAnimatedValue, Easing, effect, Image, signal, Text, untracked, View } from "nsh";
import type { JSX } from "nsh";
import { EASE_OUT_BACK } from "../_constant/motion";
import { ANTD_PRESET_COLOR_HEX, type AntdPresetColorKey } from "../_utils/color";
import { renderNode } from "../_utils/render";
import { cachedSvgUri, createSvgUriCache } from "../_utils/svg";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, toNumber } from "../_utils/style";
import { darkenHex, mixColors, useToken } from "../../theme";
import { useConfig } from "../config-provider";
import type { BadgeStatus, BadgeProps, RibbonPlacement, BadgeRibbonProps } from "./types";

export type { BadgeStatus, BadgeSemanticName, BadgeProps, BadgeRef, RibbonPlacement, RibbonSemanticName, BadgeRibbonProps, RibbonProps, BadgeRibbonRef } from "./types";

const BADGE_SCROLL_DURATION = 300;
const BADGE_ZOOM_DURATION = 300;

function resolveBadgeColor(
  color: string | undefined,
  status: BadgeStatus | undefined,
  t: ReturnType<ReturnType<typeof useToken>["token"]>,
): string {
  if (color) {
    if (color in ANTD_PRESET_COLOR_HEX) {
      const dynamicColor = t[`${color}6`];
      if (typeof dynamicColor === "string") return dynamicColor;
      return ANTD_PRESET_COLOR_HEX[color as AntdPresetColorKey];
    }
    return color;
  }
  switch (status) {
    case "success":
      return t.colorSuccess;
    case "processing":
      return t.colorInfo;
    case "error":
      return t.colorError;
    case "warning":
      return t.colorWarning;
    case "default":
      return t.colorTextPlaceholder;
    default:
      return t.colorError;
  }
}

function isCustomCountNode(count: JSX.Element): boolean {
  if (count === null || count === undefined || typeof count === "boolean") return false;
  if (typeof count === "number" || typeof count === "string") return false;
  return true;
}

function parseNumericValue(raw: JSX.Element, display: string): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const cleaned = display.endsWith("+") ? display.slice(0, -1) : display;
  if (cleaned.trim() !== "" && /^\-?\d+(\.\d+)?$/.test(cleaned.trim())) {
    const n = Number(cleaned);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

interface ScrollAnimState {
  id: number;
  from: string;
  to: string;
  direction: 1 | -1; // 1 = increment (scroll up, new enters from bottom), -1 = decrement (scroll down, new enters from top)
}

function ScrollNumberContent(props: {
  text: string;
  anim: ScrollAnimState | null;
  slotHeight: number;
  color: string;
}): JSX.Element {
  return (
    <If
      when={Boolean(props.anim)}
      else={
        <Text
          style={{
            fontSize: 12,
            lineHeight: props.slotHeight,
            color: props.color,
            fontWeight: "400",
            fontVariant: ["tabular-nums"],
            textAlign: "center",
            numberOfLines: 1,
          }}
        >
          {props.text}
        </Text>
      }
    >
      <Each of={props.anim ? [props.anim] : []} key={(s) => s.id}>
        {(stateAcc) => {
          const state = stateAcc();
          const toChars = state.to.split("");
          const fromChars = state.from.split("");
          const maxLen = Math.max(toChars.length, fromChars.length);
          const padTo = Array.from({ length: maxLen }, (_, i) => toChars[i - (maxLen - toChars.length)] ?? "");
          const padFrom = Array.from({ length: maxLen }, (_, i) => fromChars[i - (maxLen - fromChars.length)] ?? "");
          const h = props.slotHeight;

          const ty = createAnimatedValue(0);
          const anim = Animated.timing(ty, {
            toValue: state.direction === 1 ? -h : h,
            duration: BADGE_SCROLL_DURATION,
            easing: EASE_OUT_BACK,
          });
          anim.start();
          cleanup(() => anim.stop());

          const textStyle = {
            fontSize: 12,
            lineHeight: h,
            height: h,
            color: props.color,
            fontWeight: "400" as const,
            fontVariant: ["tabular-nums" as const],
            textAlign: "center" as const,
            numberOfLines: 1,
          };

          return (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", height: h }}>
              <Each of={padTo.map((ch, idx) => ({ key: `${state.id}-${idx}`, to: ch, from: padFrom[idx] ?? "" }))} key={(d) => d.key}>
                {(col) => {
                  const changed = () => col().to !== col().from;
                  return (
                    <View
                      style={{
                        position: "relative",
                        height: h,
                        overflow: "hidden",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <If
                        when={changed()}
                        else={<Text style={textStyle}>{col().to}</Text>}
                      >
                        <View
                          style={{
                            position: "relative",
                            alignItems: "center",
                            transform: [{ translateY: ty }],
                          }}
                        >
                          <Text style={{ ...textStyle, opacity: 0 }}>{col().to || col().from || " "}</Text>
                          <Text
                            style={{
                              ...textStyle,
                              position: "absolute",
                              top: 0,
                              left: 0,
                              right: 0,
                            }}
                          >
                            {col().from || " "}
                          </Text>
                          <Text
                            style={{
                              ...textStyle,
                              position: "absolute",
                              top: state.direction === 1 ? h : -h,
                              left: 0,
                              right: 0,
                            }}
                          >
                            {col().to || " "}
                          </Text>
                        </View>
                      </If>
                    </View>
                  );
                }}
              </Each>
            </View>
          );
        }}
      </Each>
    </If>
  );
}

function BadgeBase(props: BadgeProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const hasChildren = computed(
    () => props.children !== undefined && props.children !== null && props.children !== false,
  );
  const hasStatusOrColor = computed(() => Boolean(props.status || props.color));
  const isSmall = () => props.size === "small";
  const overflowCount = () => props.overflowCount ?? 99;

  const isZero = computed(() => {
    const c = props.count;
    return c === 0 || c === "0";
  });

  const isHidden = computed(() => {
    if (isCustomCountNode(props.count)) return false;
    if (isZero() && !props.showZero) return true;
    if (props.dot) return false;
    if (props.count === undefined || props.count === null || props.count === "" || props.count === false) {
      return hasChildren() || !hasStatusOrColor();
    }
    return false;
  });

  const displayCount = computed(() => {
    const c = props.count;
    if (typeof c === "number") {
      return c > overflowCount() ? `${overflowCount()}+` : String(c);
    }
    if (typeof c === "string") {
      const n = Number(c);
      if (c.trim() !== "" && Number.isFinite(n) && n > overflowCount()) {
        return `${overflowCount()}+`;
      }
      return c;
    }
    return "";
  });

  const dotColor = computed(() => resolveBadgeColor(props.color, props.status, token()));

  const tooltipTitle = computed(() => {
    if (props.title === null || props.title === false) return undefined;
    if (typeof props.title === "string") return props.title;
    if (typeof props.count === "string" || typeof props.count === "number") {
      return String(props.count);
    }
    return undefined;
  });

  const badgeHeight = () => (props.dot ? 6 : isSmall() ? 14 : 20);
  const offsetX = () => toNumber(props.offset?.[0], 0);
  const offsetY = () => toNumber(props.offset?.[1], 0);

  // Standalone status dot + text mode (matches Ant Design)
  const isStandaloneStatus = computed(
    () => !hasChildren() && hasStatusOrColor() && props.count === undefined && !props.dot,
  );

  // Preserve last non-empty count text during zoom-out so 1 -> 0 does not flash "0"
  const lastVisibleText = signal(displayCount());
  effect(() => {
    const hidden = isHidden();
    const txt = displayCount();
    if (!hidden && txt !== "") {
      lastVisibleText.set(txt);
    }
  });

  // Zoom in/out animation when indicator shows/hides (matches antZoomBadgeIn / antZoomBadgeOut).
  const initialVisible = !isHidden();
  const renderedVisible = signal(initialVisible);
  const zoomScale = createAnimatedValue(initialVisible ? 1 : 0);
  const zoomOpacity = createAnimatedValue(initialVisible ? 1 : 0);
  const EASE_IN_BACK = Easing.bezier(0.71, -0.46, 0.88, 0.6);
  let lastHidden = isHidden();
  let zoomSeq = 0;

  effect(() => {
    const hidden = isHidden();
    if (hidden === lastHidden) return;
    lastHidden = hidden;
    zoomSeq += 1;
    const seq = zoomSeq;

    if (token().motion === false) {
      batch(() => {
        renderedVisible.set(!hidden);
        zoomScale.set(hidden ? 0 : 1);
        zoomOpacity.set(hidden ? 0 : 1);
      });
      return;
    }

    if (!hidden) {
      batch(() => {
        renderedVisible.set(true);
        zoomScale.set(0);
        zoomOpacity.set(0);
      });
      Animated.parallel([
        Animated.timing(zoomScale, { toValue: 1, duration: BADGE_ZOOM_DURATION, easing: EASE_OUT_BACK }),
        Animated.timing(zoomOpacity, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad) }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(zoomScale, { toValue: 0, duration: BADGE_ZOOM_DURATION, easing: EASE_IN_BACK }),
        Animated.timing(zoomOpacity, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad) }),
      ]).start(() => {
        if (seq === zoomSeq && untracked(isHidden)) {
          renderedVisible.set(false);
        }
      });
    }
  });

  // ScrollNumber digit animation whenever displayCount changes (matches antdv-next).
  const scrollAnim = signal<ScrollAnimState | null>(null);
  let lastText = displayCount();
  let lastNum = parseNumericValue(props.count, lastText);
  let scrollSeq = 0;
  let scrollTimer: ReturnType<typeof setTimeout> | null = null;

  const clearScrollTimer = () => {
    if (scrollTimer !== null) {
      clearTimeout(scrollTimer);
      scrollTimer = null;
    }
  };
  cleanup(clearScrollTimer);

  effect(() => {
    const nextText = displayCount();
    const nextNum = parseNumericValue(props.count, nextText);
    const hidden = isHidden();
    const isDot = Boolean(props.dot);
    if (nextText === lastText) return;

    const prevText = lastText;
    const prevNum = lastNum;
    lastText = nextText;
    lastNum = nextNum;

    if (
      hidden ||
      isDot ||
      token().motion === false ||
      isCustomCountNode(props.count) ||
      prevText === "" ||
      nextText === "" ||
      prevText.includes("+") ||
      nextText.includes("+")
    ) {
      clearScrollTimer();
      scrollAnim.set(null);
      return;
    }

    const direction: 1 | -1 =
      prevNum !== null && nextNum !== null
        ? nextNum >= prevNum
          ? 1
          : -1
        : 1;

    clearScrollTimer();
    scrollSeq += 1;
    const seq = scrollSeq;
    scrollAnim.set({ id: seq, from: prevText, to: nextText, direction });
    scrollTimer = setTimeout(() => {
      scrollTimer = null;
      if (seq === scrollSeq) {
        scrollAnim.set(null);
      }
    }, BADGE_SCROLL_DURATION + 20);
  });

  const renderIndicator = (): JSX.Element => {
    if (isCustomCountNode(props.count)) {
      return (
        <View
          class={sem().classes.indicator}
          tooltip={tooltipTitle()}
          style={mergeStyles(
            hasChildren()
              ? {
                  position: "absolute",
                  top: offsetY() - 8,
                  ...(isRtl() ? { left: -offsetX() - 8 } : { right: -offsetX() - 8 }),
                  zIndex: 1,
                }
              : undefined,
            {
              opacity: zoomOpacity,
              transform: [{ scale: zoomScale }],
            },
            sem().styles.indicator,
          )}
        >
          {props.count}
        </View>
      );
    }

    if (props.dot) {
      const d = 6;
      return (
        <View
          class={sem().classes.indicator}
          tooltip={tooltipTitle()}
          style={mergeStyles(
            {
              width: d,
              height: d,
              borderRadius: d / 2,
              backgroundColor: dotColor(),
              borderWidth: hasChildren() ? 1 : 0,
              borderColor: token().colorBgContainer,
              position: hasChildren() ? "absolute" : "relative",
              top: hasChildren() ? offsetY() - d / 2 : undefined,
              ...(hasChildren()
                ? isRtl()
                  ? { left: -offsetX() - d / 2 }
                  : { right: -offsetX() - d / 2 }
                : undefined),
              zIndex: hasChildren() ? 1 : undefined,
              opacity: zoomOpacity,
              transform: [{ scale: zoomScale }],
            },
            sem().styles.indicator,
          )}
        >
          <If when={props.status === "processing" && token().motion !== false}>
            <View
              style={{
                position: "absolute",
                top: -1,
                left: -1,
                right: -1,
                bottom: -1,
                borderRadius: d,
                borderWidth: 1,
                borderColor: dotColor(),
                animationName: "ping",
                animationDuration: 1200,
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                pointerEvents: "none",
              }}
            />
          </If>
        </View>
      );
    }

    const h = badgeHeight();
    const slotH = hasChildren() ? h - 2 : h;
    const text = isHidden() ? lastVisibleText() : displayCount();
    const isSingle = text.length <= 1;
    const approxBadgeW = isSingle ? h : Math.max(h, text.length * (isSmall() ? 6 : 7) + (isSmall() ? 8 : 12));

    return (
      <View
        class={sem().classes.indicator}
        tooltip={tooltipTitle()}
        style={mergeStyles(
          {
            minWidth: h,
            height: h,
            borderRadius: h / 2,
            paddingHorizontal: isSingle ? 0 : isSmall() ? 4 : 6,
            backgroundColor: dotColor(),
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            borderWidth: hasChildren() ? 1 : 0,
            borderColor: token().colorBorderBg,
            position: hasChildren() ? "absolute" : "relative",
            top: hasChildren() ? offsetY() - h / 2 : undefined,
            ...(hasChildren()
              ? isRtl()
                ? { left: -offsetX() - Math.round(approxBadgeW / 2) }
                : { right: -offsetX() - Math.round(approxBadgeW / 2) }
              : undefined),
            zIndex: hasChildren() ? 1 : undefined,
            opacity: zoomOpacity,
            transform: [{ scale: zoomScale }],
            transitionProperty: "background-color",
            transitionDuration: token().motion === false ? 0 : 200,
          },
          sem().styles.indicator,
        )}
      >
        <ScrollNumberContent
          text={text}
          anim={scrollAnim()}
          slotHeight={slotH}
          color={token().colorTextLightSolid}
        />
      </View>
    );
  };

  return (
    <View
      class={cx(props.rootClass, props.class, sem().classes.root)}
      style={mergeStyles(
        {
          position: "relative",
          flexDirection: isStandaloneStatus() ? "row" : "column",
          alignItems: isStandaloneStatus() ? "center" : "flex-start",
          width: "fit-content",
        },
        sem().styles.root,
        props.style,
      )}
    >
      <If when={isStandaloneStatus()}>
        <View
          class={sem().classes.indicator}
          style={mergeStyles(
            {
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: dotColor(),
              position: "relative",
              flexShrink: 0,
            },
            sem().styles.indicator,
          )}
        >
          <If when={props.status === "processing"}>
            <View
              style={{
                position: "absolute",
                top: -1,
                left: -1,
                right: -1,
                bottom: -1,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: dotColor(),
                animationName: "ping",
                animationDuration: 1200,
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                pointerEvents: "none",
              }}
            />
          </If>
        </View>
        <If when={props.text !== undefined && props.text !== null && props.text !== false}>
          <View style={{ marginLeft: 8 }}>
            {() =>
              renderNode(props.text, {
                fontSize: token().fontSize,
                color: token().colorText,
              })
            }
          </View>
        </If>
      </If>

      <If when={!isStandaloneStatus()}>
        {props.children}
        <If when={renderedVisible()}>{renderIndicator}</If>
      </If>
    </View>
  );
}

const CORNER_SVG_CACHE = createSvgUriCache(32);

function buildCornerSvg(color: string, isStart: boolean): string {
  return cachedSvgUri(CORNER_SVG_CACHE, `${color}|${isStart ? 1 : 0}`, () => {
    const pts = isStart ? "0,0 8,0 8,8" : "0,0 8,0 0,8";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><polygon points="${pts}" fill="${color}"/></svg>`;
  });
}

export function BadgeRibbon(props: BadgeRibbonProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const placement = (): RibbonPlacement => props.placement ?? "end";
  const isStart = () => (cfg.direction() === "rtl" ? placement() !== "start" : placement() === "start");

  const bgColor = computed(() => {
    const c = props.color;
    if (!c) return token().colorPrimary;
    if (c in ANTD_PRESET_COLOR_HEX) {
      const dynamicColor = token()[`${c}6`];
      if (typeof dynamicColor === "string") return dynamicColor;
      return ANTD_PRESET_COLOR_HEX[c as AntdPresetColorKey];
    }
    return c;
  });

  const cornerColor = computed(() => {
    const bg = bgColor();
    if (bg.startsWith("#")) return darkenHex(bg, 25);
    return mixColors(bg, "#000000", 25);
  });
  const cornerSvgSrc = computed(() => buildCornerSvg(cornerColor(), isStart()));

  return (
    <View
      class={cx(props.rootClass, props.class, sem().classes.root)}
      style={mergeStyles({ position: "relative" }, sem().styles.root, props.style)}
    >
      {props.children}
      <View
        class={sem().classes.indicator}
        style={mergeStyles(
          {
            position: "absolute",
            top: 8,
            left: isStart() ? -8 : undefined,
            right: isStart() ? undefined : -8,
            zIndex: 2,
            alignItems: isStart() ? "flex-start" : "flex-end",
          },
          sem().styles.indicator,
        )}
      >
        <View
          class={sem().classes.content}
          style={mergeStyles(
            {
              height: 22,
              paddingHorizontal: 8,
              backgroundColor: bgColor(),
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              borderBottomRightRadius: isStart() ? 4 : 0,
              borderBottomLeftRadius: isStart() ? 0 : 4,
              justifyContent: "center",
              alignItems: "center",
            },
            sem().styles.content,
          )}
        >
          {() =>
            renderNode(props.text, {
              fontSize: token().fontSize,
              lineHeight: token().fontHeight,
              color: token().colorTextLightSolid,
              fontWeight: "400",
            })
          }
        </View>
        <Image
          src={cornerSvgSrc()}
          style={{
            width: 8,
            height: 6,
            objectFit: "fill",
          }}
        />
      </View>
    </View>
  );
}

export const Badge = Object.assign(BadgeBase, {
  Ribbon: BadgeRibbon,
});

export default Badge;
