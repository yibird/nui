import { Animated, Canvas, cleanup, computed, context, createAnimatedValue, effect, openUrl, signal, Text, View } from "nsh";
import type { JSX, PressEvent, StyleProp, TextStyle, ViewStyle } from "nsh";
import { EASE_OUT } from "../_constant/motion";
import { useMergedState } from "../_hooks";
import { motionDuration, TransitionBox, useWave } from "../_internal";
import { genUid, isEmptyNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { mixColors, useToken } from "../../theme";
import { Close, FileText, renderTintedNode, VerticalAlignTop } from "../_icons";
import { useConfig } from "../config-provider";
import type { FloatButtonShape, FloatButtonGroupTrigger, FloatButtonPlacement, FloatButtonBadgeProps, FloatButtonGroupContextValue, FloatButtonProps, FloatButtonGroupProps, BackTopProps } from "./types";

export type { FloatButtonType, FloatButtonShape, FloatButtonGroupTrigger, FloatButtonPlacement, FloatButtonSemanticName, FloatButtonGroupSemanticName, FloatButtonBadgeProps, FloatButtonGroupContextValue, FloatButtonProps, FloatButtonGroupProps, BackTopProps } from "./types";

interface InternalFloatGroupContext extends FloatButtonGroupContextValue {
  isStaticSquare?: () => boolean;
  registerItem?: (id: string) => () => void;
  itemIndex?: (id: string) => number;
  itemCount?: () => number;
}

type FloatButtonInternalProps = FloatButtonProps & { _inline?: boolean };

export const FloatButtonGroupContext = context<InternalFloatGroupContext | null>(null);

function renderBadge(
  badge: FloatButtonBadgeProps | undefined,
  errorColor: string,
  ringColor: string,
  textColor: string,
  shape: FloatButtonShape,
): JSX.Element {
  if (!badge) return null;
  if (badge.dot) {
    return (
      <View
        class={badge.class}
        style={mergeStyles(
          {
            position: "absolute",
            top: shape === "square" ? -2 : 4,
            right: shape === "square" ? -2 : 4,
            width: 8,
            height: 8,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: ringColor,
            backgroundColor: badge.color ?? errorColor,
            pointerEvents: "none",
          },
          badge.style,
        )}
      />
    );
  }
  const count = badge.count;
  if (count === undefined || (count === 0 && !badge.showZero)) return null;
  const max = badge.overflowCount ?? 99;
  const label = count > max ? `${max}+` : String(count);
  return (
    <View
      class={badge.class}
      style={mergeStyles(
        {
          position: "absolute",
          top: -6,
          right: -6,
          minWidth: 18,
          height: 18,
          paddingHorizontal: 5,
          borderRadius: 9,
          borderWidth: 1,
          borderColor: ringColor,
          backgroundColor: badge.color ?? errorColor,
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        },
        badge.style,
      )}
    >
      <Text style={{ color: textColor, fontSize: 11, fontWeight: 500, lineHeight: 14 }}>
        {label}
      </Text>
    </View>
  );
}

function FloatButtonComponent(props: FloatButtonInternalProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const groupCtx = FloatButtonGroupContext();
  const wave = useWave();
  const itemId = genUid("nui-fb");
  if (groupCtx?.registerItem) {
    cleanup(groupCtx.registerItem(itemId));
  }

  const shape = computed<FloatButtonShape>(() => groupCtx?.shape() ?? props.shape ?? "circle");
  const isPrimary = computed(() => props.type === "primary");
  const isDisabled = computed(() => Boolean(props.disabled));
  const isStaticSquareItem = () => Boolean(groupCtx?.isStaticSquare?.());
  const itemIdx = () => groupCtx?.itemIndex?.(itemId) ?? -1;
  const itemTotal = () => groupCtx?.itemCount?.() ?? 0;
  const isAfterFirst = () => isStaticSquareItem() && itemIdx() > 0;
  const isFirstStatic = () => isStaticSquareItem() && itemIdx() === 0;
  const isLastStatic = () => isStaticSquareItem() && itemTotal() > 0 && itemIdx() === itemTotal() - 1;
  const labelNode = () => props.content ?? props.description;
  const hasLabel = computed(() => !isEmptyNode(labelNode()));
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const bg = () => {
    const t = token();
    if (isDisabled()) return t.colorBgContainerDisabled;
    return isPrimary() ? t.colorPrimary : t.colorBgElevated;
  };
  const fg = () => {
    const t = token();
    if (isDisabled()) return t.colorTextDisabled;
    return isPrimary() ? t.colorTextLightSolid : t.colorText;
  };

  const handlePress = (e: PressEvent) => {
    if (isDisabled()) return;
    wave.trigger(token().colorPrimary);
    props.onClick?.(e);
    props.onPress?.(e);
    if (props.href) {
      openUrl(props.href).catch(() => {});
    }
  };

  const isInline = Boolean(props._inline || groupCtx?.inGroup);

  const rootStyle = computed<ViewStyle>(() => {
    const t = token();
    const isCircle = shape() === "circle";
    const style: ViewStyle = {
      position: isInline ? "relative" : "fixed",
      width: t.controlHeightLG,
      minHeight: t.controlHeightLG,
      paddingVertical: hasLabel() ? 4 : 0,
      paddingHorizontal: 4,
      backgroundColor: bg(),
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
      cursor: isDisabled() ? "not-allowed" : "pointer",
      transitionProperty: "background-color, box-shadow, opacity",
      transitionDuration: motionDuration(t, 200),
    };
    if (!isInline) {
      if (isRtl()) {
        style.left = 24;
      } else {
        style.right = 24;
      }
      style.bottom = 48;
      style.zIndex = 1000;
    }
    if (isStaticSquareItem()) {
      const r = t.borderRadiusLG;
      style.borderTopLeftRadius = isFirstStatic() ? r : 0;
      style.borderTopRightRadius = isFirstStatic() ? r : 0;
      style.borderBottomLeftRadius = isLastStatic() ? r : 0;
      style.borderBottomRightRadius = isLastStatic() ? r : 0;
      if (isAfterFirst()) {
        style.borderTopWidth = 1;
        style.borderTopColor = t.colorSplit;
      }
    } else {
      style.borderRadius = isCircle ? t.controlHeightLG / 2 : t.borderRadiusLG;
      style.boxShadow = t.boxShadowSecondary;
    }
    return style;
  });

  const hoverStyle = computed<ViewStyle>(() => {
    if (isDisabled()) return {};
    const t = token();
    return {
      backgroundColor: isPrimary()
        ? t.colorPrimaryHover
        : mixColors(t.colorBgElevated, t.isDark ? "#ffffff" : "#000000", t.isDark ? 8 : 4),
    };
  });

  const activeStyle = computed<ViewStyle>(() => {
    if (isDisabled()) return {};
    const t = token();
    return {
      backgroundColor: isPrimary()
        ? t.colorPrimaryActive
        : mixColors(t.colorBgElevated, t.isDark ? "#ffffff" : "#000000", t.isDark ? 12 : 6),
    };
  });

  return (
    <View
      role={props.href ? "link" : "button"}
      disabled={isDisabled()}
      focusable={!isDisabled()}
      focusVisibleStyle={{
        outlineWidth: 2,
        outlineOffset: 1,
        outlineColor: token().colorPrimaryBorder,
        outlineStyle: "solid",
      }}
      accessibilityLabel={props.accessibilityLabel ?? props.ariaLabel}
      tooltip={props.tooltip}
      testID={props.testID}
      class={cx(props.rootClass, props.class, sem().classes.root)}
      style={mergeStyles(rootStyle(), sem().styles.root as StyleProp<ViewStyle>, props.style)}
      hoverStyle={hoverStyle()}
      activeStyle={activeStyle()}
      onPress={handlePress}
      onMouseEnter={props.onMouseEnter}
      onMouseLeave={props.onMouseLeave}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
    >
      <If when={!isEmptyNode(props.icon) || !hasLabel()}>
        <View
          class={sem().classes.icon}
          style={mergeStyles(
            { alignItems: "center", justifyContent: "center" },
            sem().styles.icon as StyleProp<ViewStyle>,
          )}
        >
          {!isEmptyNode(props.icon)
            ? renderTintedNode(props.icon, fg, { fontSize: 18, color: fg() })
            : <FileText size={18} color={fg()} />}
        </View>
      </If>
      <If when={hasLabel()}>
        <View class={sem().classes.content}>
          {renderTintedNode(
            labelNode(),
            fg,
            mergeStyles<TextStyle>(
              { fontSize: 12, color: fg(), textAlign: "center", lineHeight: 14 },
              sem().styles.content as StyleProp<TextStyle>,
            ),
          )}
        </View>
      </If>
      {wave.view({
        borderRadii: isStaticSquareItem()
          ? [
              isFirstStatic() ? token().borderRadiusLG : 0,
              isFirstStatic() ? token().borderRadiusLG : 0,
              isLastStatic() ? token().borderRadiusLG : 0,
              isLastStatic() ? token().borderRadiusLG : 0,
            ]
          : undefined,
        borderRadius: isStaticSquareItem()
          ? undefined
          : shape() === "circle"
            ? token().controlHeightLG / 2
            : token().borderRadiusLG,
      })}
      {renderBadge(props.badge, token().colorError, token().colorBgContainer, token().colorTextLightSolid, shape())}
    </View>
  );
}

export function FloatButtonGroup(props: FloatButtonGroupProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const childIds = signal<string[]>([]);

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => props.onOpenChange?.(next),
  });

  const shape = computed<FloatButtonShape>(() => props.shape ?? "circle");
  const placement = computed<FloatButtonPlacement>(() => props.placement ?? "top");
  const triggerMode = computed<FloatButtonGroupTrigger | undefined>(() => props.trigger);
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const isStaticGroup = computed(() => !triggerMode());

  const ctxValue: InternalFloatGroupContext = {
    shape,
    inGroup: true,
    isStaticSquare: () => isStaticGroup() && shape() === "square",
    registerItem: (id) => {
      childIds.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
      return () => {
        childIds.update((prev) => prev.filter((item) => item !== id));
      };
    },
    itemIndex: (id) => childIds().indexOf(id),
    itemCount: () => childIds().length,
  };

  const listPositionStyle = computed<ViewStyle>(() => {
    const p = placement();
    const h = token().controlHeightLG;
    const isHoriz = p === "left" || p === "right";
    const base: ViewStyle = {
      position: "absolute",
      display: "flex",
      flexDirection: isHoriz ? "row" : "column",
      gap: 16,
      zIndex: 1000,
    };
    if (p === "top") return { ...base, bottom: h, paddingBottom: 16, left: 0 };
    if (p === "bottom") return { ...base, top: h, paddingTop: 16, left: 0 };
    if (p === "left") return { ...base, right: h, paddingRight: 16, top: 0 };
    return { ...base, left: h, paddingLeft: 16, top: 0 };
  });

  const animMode = () => {
    const p = placement();
    if (p === "top") return "slide-up" as const;
    if (p === "bottom") return "slide-down" as const;
    if (p === "left") return "slide-left" as const;
    return "slide-right" as const;
  };

  return (
    <FloatButtonGroupContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class, sem().classes.root)}
        testID={props.testID}
        onMouseEnter={
          triggerMode() === "hover"
            ? (e) => {
                setOpen(true);
                props.onMouseEnter?.(e);
              }
            : props.onMouseEnter
        }
        onMouseLeave={
          triggerMode() === "hover"
            ? (e) => {
                setOpen(false);
                props.onMouseLeave?.(e);
              }
            : props.onMouseLeave
        }
        style={mergeStyles(
          {
            position: "fixed",
            ...(isRtl() ? { left: 24 } : { right: 24 }),
            bottom: 48,
            flexDirection: "column",
            alignItems: "center",
            gap: isStaticGroup() ? 8 : 0,
            zIndex: 1000,
          },
          sem().styles.root as StyleProp<ViewStyle>,
          props.style,
        )}
      >
        <If
          when={!isStaticGroup()}
          else={
            <View
              class={sem().classes.list}
              style={mergeStyles(
                {
                  flexDirection: "column",
                  alignItems: "center",
                  gap: shape() === "circle" ? 16 : 0,
                  borderRadius: shape() === "circle" ? undefined : token().borderRadiusLG,
                  boxShadow:
                    shape() === "circle"
                      ? undefined
                      : token().isDark
                        ? "0 6px 16px rgba(0, 0, 0, 0.36)"
                        : "0 6px 16px 0 rgba(0, 0, 0, 0.08)",
                },
                sem().styles.list as StyleProp<ViewStyle>,
              )}
            >
              {props.children}
            </View>
          }
        >
          {() => (
            <>
              <If when={open()}>
                <TransitionBox
                  mode={animMode()}
                  duration={300}
                  class={sem().classes.list}
                  style={mergeStyles(listPositionStyle(), sem().styles.list as StyleProp<ViewStyle>)}
                >
                  {props.children}
                </TransitionBox>
              </If>
              <FloatButtonComponent
                type={props.type}
                shape={shape()}
                disabled={props.disabled}
                tooltip={props.tooltip}
                ariaLabel={props.ariaLabel ?? props.accessibilityLabel}
                badge={props.badge}
                content={props.content ?? props.description}
                class={sem().classes.trigger}
                style={sem().styles.trigger as StyleProp<ViewStyle>}
                icon={
                  open()
                    ? (props.closeIcon ?? <Close size={18} />)
                    : (props.icon ?? <FileText size={18} />)
                }
                onClick={(e) => {
                  if (triggerMode() === "click") {
                    setOpen(!open());
                  }
                  props.onClick?.(e);
                }}
                onPress={props.onPress}
              />
            </>
          )}
        </If>
      </View>
    </FloatButtonGroupContext.Provider>
  );
}

export function BackTop(props: BackTopProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const groupCtx = FloatButtonGroupContext();
  const inGroup = Boolean(groupCtx?.inGroup);
  const visible = computed<boolean>(() => {
    const threshold = props.visibilityHeight ?? 400;
    if (props.scrollTop === undefined) return true;
    return props.scrollTop >= threshold;
  });
  const mounted = signal<boolean>(visible());
  const fadeOpacity = createAnimatedValue(visible() ? 1 : 0);
  let fadeAnim: { start: (cb?: (r: { finished: boolean }) => void) => void; stop: () => void } | null = null;
  let fadeGen = 0;
  effect(() => {
    const show = visible();
    fadeGen += 1;
    const gen = fadeGen;
    fadeAnim?.stop();
    fadeAnim = null;
    if (show) {
      const openingFresh = !mounted();
      mounted.set(true);
      if (token().motion === false) {
        fadeOpacity.set(1);
        return;
      }
      if (openingFresh) fadeOpacity.set(0);
      fadeAnim = Animated.timing(fadeOpacity, { toValue: 1, duration: 200, easing: EASE_OUT });
      fadeAnim.start();
    } else if (mounted()) {
      if (token().motion === false) {
        fadeOpacity.set(0);
        mounted.set(false);
        return;
      }
      fadeAnim = Animated.timing(fadeOpacity, { toValue: 0, duration: 150, easing: EASE_OUT });
      fadeAnim.start(({ finished }) => {
        if (finished && gen === fadeGen && !visible()) {
          mounted.set(false);
        }
      });
    }
  });
  cleanup(() => {
    fadeGen += 1;
    fadeAnim?.stop();
  });

  const progressPct = () => {
    if (!props.showProgress || props.scrollTop === undefined) return 0;
    const base = Math.max((props.visibilityHeight ?? 400) * 2, 400);
    return clamp(props.scrollTop / base, 0, 1);
  };

  const handlePress = (e?: PressEvent) => {
    const rawRef = typeof props.scrollRef === "function" ? props.scrollRef() : props.scrollRef;
    rawRef?.scrollTo({ y: 0, animated: (props.duration ?? 450) > 0 });
    props.onClick?.(e);
    props.onPress?.(e);
  };

  return (
    <If when={mounted()}>
      <View
        style={mergeStyles(
          inGroup
            ? {
                position: "relative",
                opacity: fadeOpacity,
                pointerEvents: visible() ? "auto" : "none",
              }
            : {
                position: "fixed",
                ...(isRtl() ? { left: 24 } : { right: 24 }),
                bottom: 48,
                zIndex: 1000,
                opacity: fadeOpacity,
                pointerEvents: visible() ? "auto" : "none",
              },
          props.style,
        )}
      >
        <FloatButtonComponent
          _inline
          type={props.type}
          shape={props.shape}
          content={props.content ?? props.description}
          tooltip={props.tooltip}
          badge={props.badge}
          disabled={props.disabled}
          ariaLabel={props.ariaLabel ?? props.accessibilityLabel ?? "Back to top"}
          classes={props.classes}
          styles={props.styles}
          class={props.class}
          rootClass={props.rootClass}
          testID={props.testID}
          icon={props.icon ?? <VerticalAlignTop size={18} />}
          onClick={handlePress}
        />
        <If when={Boolean(props.showProgress)}>
          <Canvas
            accessibilityElementsHidden
            importantForAccessibility="no"
            style={{
              position: "absolute",
              top: -2,
              left: -2,
              width: token().controlHeightLG + 4,
              height: token().controlHeightLG + 4,
              pointerEvents: "none",
              zIndex: 1,
            }}
            draw={(ctx, sz) => {
              const r = Math.min(sz.width, sz.height) / 2 - 1.5;
              const cxMid = sz.width / 2;
              const cyMid = sz.height / 2;
              const pct = progressPct();
              ctx.clearRect(0, 0, sz.width, sz.height);
              ctx.beginPath();
              ctx.arc(cxMid, cyMid, r, 0, Math.PI * 2);
              ctx.strokeStyle = token().colorSplit;
              ctx.lineWidth = 2;
              ctx.stroke();
              if (pct > 0) {
                ctx.beginPath();
                ctx.arc(cxMid, cyMid, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
                ctx.strokeStyle = token().colorPrimary;
                ctx.lineWidth = 2;
                ctx.lineCap = "round";
                ctx.stroke();
              }
            }}
          />
        </If>
      </View>
    </If>
  );
}

export const FloatButton = Object.assign(FloatButtonComponent, {
  Group: FloatButtonGroup,
  BackTop,
});

export default FloatButton;
