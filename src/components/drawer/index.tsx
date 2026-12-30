import { Animated, batch, cleanup, computed, context, createAnimatedValue, effect, Overlay, PanResponder, Scroll, signal, View, windowSize } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useThrottle } from "../_hooks";
import { EASE_DRAWER_LEAVE, EASE_IN_OUT, EASE_OUT_QUINT } from "../_constant/motion";
import { isFunc, isNumber, isObject, isString } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles, parseSize, toNumber } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig, useLocale } from "../config-provider";
import { Close } from "../_icons";
import type { DrawerPlacement, DrawerSemanticClassNames, DrawerSemanticStyles, DrawerProps, DrawerPurePanelProps } from "./types";

export type { DrawerPlacement, DrawerSizeType, PushState, DrawerResizableConfig, DrawerSemanticClassNames, DrawerSemanticStyles, DrawerClassNamesType, DrawerStylesType, DrawerClosableType, DrawerMaskType, DrawerProps, DrawerPurePanelProps } from "./types";

interface DrawerContextValue {
  push: () => void;
  pull: () => void;
}

const DrawerContext = context<DrawerContextValue | null>(null);

function LoadingSkeleton(): JSX.Element {
  const { token } = useToken();
  const op = createAnimatedValue(1);
  if (token().motion !== false) {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(op, { toValue: 0.45, duration: 750, easing: EASE_IN_OUT }),
        Animated.timing(op, { toValue: 1, duration: 750, easing: EASE_IN_OUT }),
      ]),
    );
    anim.start();
    cleanup(() => anim.stop());
  }
  const pulse = (): Partial<ViewStyle> => ({
    backgroundColor: token().colorFill,
    borderRadius: token().borderRadiusXS,
    height: 16,
    opacity: op,
  });
  return (
    <View style={{ gap: token().marginMD }}>
      <View style={{ ...pulse(), width: "38%" }} />
      <View style={{ ...pulse(), width: "100%" }} />
      <View style={{ ...pulse(), width: "100%" }} />
      <View style={{ ...pulse(), width: "61%" }} />
      <View style={{ ...pulse(), width: "100%", marginTop: token().marginSM }} />
      <View style={{ ...pulse(), width: "80%" }} />
    </View>
  );
}

export function PurePanel(props: DrawerPurePanelProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();

  const cfg = useConfig();
  const resolvedClosable = () =>
    props.closable !== undefined && props.closable !== null
      ? props.closable
      : (cfg.components().drawer as { closable?: typeof props.closable } | undefined)?.closable;
  const isClosable = () => resolvedClosable() !== false && props.closeIcon !== false && props.closeIcon !== null;
  const closableCfg = () => {
    const c = resolvedClosable();
    return isObject(c) ? c : undefined;
  };
  const closePlacement = () => closableCfg()?.placement ?? "start";
  const hasHeader = () =>
    isClosable() ||
    (props.title !== undefined && props.title !== null && props.title !== false) ||
    (props.extra !== undefined && props.extra !== null && props.extra !== false);

  const renderCloseBtn = () => (
    <Button
      disabled={closableCfg()?.disabled}
      accessibilityLabel={closableCfg()?.["aria-label"] ?? locale().global.close}
      onPress={() => {
        closableCfg()?.onClose?.();
        props.onClose?.();
      }}
      hitSlop={6}
      class={props.classes?.close}
      focusVisibleStyle={{
        outlineWidth: 2,
        outlineOffset: 1,
        outlineColor: token().colorPrimaryBorder,
        outlineStyle: "solid",
      }}
      hoverStyle={{ backgroundColor: token().colorBgTextHover }}
      style={mergeStyles(
        {
          width: 24,
          height: 24,
          borderRadius: token().borderRadiusSM,
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          flexShrink: 0,
          transitionProperty: "background-color, color",
          transitionDuration: token().motion === false ? 0 : 200,
        },
        props.styles?.close,
      )}
    >
      {props.closeIcon !== undefined ? (
        renderNode(props.closeIcon, { color: token().colorIcon, fontSize: token().fontSizeLG })
      ) : closableCfg()?.closeIcon !== undefined ? (
        renderNode(closableCfg()?.closeIcon, { color: token().colorIcon, fontSize: token().fontSizeLG })
      ) : (
        <Close size={token().fontSizeIcon + 2} color={token().colorIcon} />
      )}
    </Button>
  );

  return (
    <View
      class={props.classes?.section}
      style={mergeStyles(
        {
          flex: 1,
          backgroundColor: token().colorBgElevated,
          flexDirection: "column",
          overflow: "hidden",
        },
        props.styles?.section,
        props.style,
      )}
    >
      <If when={hasHeader()}>
        <View
          class={props.classes?.header}
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: token().padding,
              paddingHorizontal: token().paddingLG,
              borderBottomWidth: token().lineWidth,
              borderBottomColor: token().colorSplit,
              gap: token().marginXS,
              flexShrink: 0,
            },
            props.headerStyle,
            props.styles?.header,
          )}
        >
          <View style={{ flexDirection: "row", alignItems: "center", flex: 1, minWidth: 0, gap: token().marginXS }}>
            <If when={isClosable() && closePlacement() === "start"}>{renderCloseBtn()}</If>
            <If when={props.title !== undefined && props.title !== null && props.title !== false}>
              <View style={{ flex: 1, minWidth: 0 }}>
                {renderNode(
                  props.title,
                  mergeStyles(
                    {
                      color: token().colorTextHeading,
                      fontSize: token().fontSizeLG,
                      lineHeight: Math.round(token().fontSizeLG * token().lineHeightLG),
                      fontWeight: "600",
                    },
                    props.styles?.title as StyleProp<TextStyle>,
                  ),
                  props.classes?.title,
                )}
              </View>
            </If>
          </View>
          <If when={props.extra !== undefined && props.extra !== null && props.extra !== false}>
            <View
              class={props.classes?.extra}
              style={mergeStyles({ flexShrink: 0, flexDirection: "row", alignItems: "center", gap: token().marginXS }, props.styles?.extra)}
            >
              {renderNode(props.extra, { fontSize: token().fontSize, color: token().colorText })}
            </View>
          </If>
          <If when={isClosable() && closePlacement() === "end"}>{renderCloseBtn()}</If>
        </View>
      </If>

      <Scroll
        class={props.classes?.body}
        style={{ flex: 1, minHeight: 0 }}
        contentStyle={mergeStyles({ padding: token().paddingLG }, props.bodyStyle, props.styles?.body)}
      >
        <If when={props.loading} else={renderNode(props.children, { fontSize: token().fontSize, color: token().colorText })}>
          <LoadingSkeleton />
        </If>
      </Scroll>

      <If when={props.footer !== undefined && props.footer !== null && props.footer !== false}>
        <View
          class={props.classes?.footer}
          style={mergeStyles(
            {
              paddingVertical: token().paddingXS,
              paddingHorizontal: token().padding,
              borderTopWidth: token().lineWidth,
              borderTopColor: token().colorSplit,
              flexShrink: 0,
            },
            props.footerStyle,
            props.styles?.footer,
          )}
        >
          {renderNode(props.footer, { fontSize: token().fontSize, color: token().colorText })}
        </View>
      </If>
    </View>
  );
}

function DrawerComponent(props: DrawerProps): JSX.Element {
  const { token } = useToken();
  const parentDrawer = DrawerContext();
  const sem = computed((): { classes: DrawerSemanticClassNames; styles: DrawerSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: isFunc(props.styles) ? props.styles({ props }) : (props.styles ?? {}),
  }));

  const placement = (): DrawerPlacement => props.placement ?? "right";
  const isHorizontal = () => placement() === "left" || placement() === "right";

  const mounted = signal(Boolean(props.open));
  const hasOpenedOnce = signal(Boolean(props.open));
  let pushCount = 0;
  let wrapperRef: ViewRef | null = null;
  const resizedSize = signal<number | undefined>(undefined);
  const isDragging = signal(false);
  const keepAlive = () => props.destroyOnHidden !== true && props.destroyOnClose !== true;

  const maskOpacity = createAnimatedValue(props.open ? 1 : 0);
  const slideOffset = createAnimatedValue(props.open ? 0 : 1);
  const pushShift = createAnimatedValue(0);

  let animGen = 0;

  const baseSize = (): number | `${number}%` => {
    const explicit = isHorizontal() ? props.width : props.height;
    if (explicit !== undefined) return parseSize(explicit, 378) ?? 378;
    if (isNumber(props.size)) return props.size;
    if (isString(props.size)) {
      if (props.size === "large") return 736;
      if (props.size === "default") return 378;
      return parseSize(props.size, 378) ?? 378;
    }
    return 378;
  };

  const panelSize = () => resizedSize() ?? baseSize();

  const numericPanelSize = () => {
    const s = panelSize();
    if (isNumber(s)) return s;
    const trimmed = s.trim();
    if (trimmed.endsWith("%")) {
      const ws = windowSize();
      const axis = isHorizontal() ? (ws.width || 1024) : (ws.height || 768);
      const pct = parseFloat(trimmed);
      if (Number.isFinite(pct)) return Math.round((pct / 100) * axis);
    }
    return toNumber(s, 378);
  };

  const pushDistance = () => {
    if (props.push === false) return 0;
    if (isObject(props.push)) return toNumber(props.push.distance, 180);
    return 180;
  };

  let activePushAnim: { stop: () => void } | null = null;
  let activeDrawerAnim: { stop: () => void } | null = null;
  let pushedParent = false;

  const pushParentOnce = () => {
    if (!pushedParent && parentDrawer) {
      pushedParent = true;
      parentDrawer.push();
    }
  };

  const pullParentOnce = () => {
    if (pushedParent && parentDrawer) {
      pushedParent = false;
      parentDrawer.pull();
    }
  };

  effect(() => {
    void placement();
    void (isHorizontal() ? props.width : props.height);
    resizedSize.set(undefined);
  });

  cleanup(() => {
    animGen += 1;
    activePushAnim?.stop();
    activePushAnim = null;
    activeDrawerAnim?.stop();
    activeDrawerAnim = null;
    pullParentOnce();
  });

  const childCtx: DrawerContextValue = {
    push() {
      pushCount += 1;
      parentDrawer?.push();
      const target = pushDistance() * pushCount;
      activePushAnim?.stop();
      if (token().motion === false) {
        pushShift.set(target);
        return;
      }
      const anim = Animated.timing(pushShift, {
        toValue: target,
        duration: 280,
        easing: EASE_OUT_QUINT,
      });
      activePushAnim = anim;
      anim.start();
    },
    pull() {
      pushCount = Math.max(0, pushCount - 1);
      parentDrawer?.pull();
      const target = pushDistance() * pushCount;
      activePushAnim?.stop();
      if (token().motion === false) {
        pushShift.set(target);
        return;
      }
      const anim = Animated.timing(pushShift, {
        toValue: target,
        duration: 240,
        easing: EASE_OUT_QUINT,
      });
      activePushAnim = anim;
      anim.start();
    },
  };

  effect(() => {
    const isOpen = Boolean(props.open);
    const gen = ++animGen;
    activeDrawerAnim?.stop();
    const useMotion = token().motion !== false;

    if (isOpen) {
      hasOpenedOnce.set(true);
      queueMicrotask(() => wrapperRef?.focus?.());
      if (!useMotion) {
        batch(() => {
          maskOpacity.set(1);
          slideOffset.set(0);
          if (!mounted()) mounted.set(true);
        });
        pushParentOnce();
        activeDrawerAnim = null;
        props.afterOpenChange?.(true);
        return;
      }
      if (!mounted()) {
        batch(() => {
          maskOpacity.set(0);
          slideOffset.set(1);
          mounted.set(true);
        });
      }
      pushParentOnce();
      const anim = Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 1,
          duration: 300,
          easing: EASE_OUT_QUINT,
        }),
        Animated.timing(slideOffset, {
          toValue: 0,
          duration: 300,
          easing: EASE_OUT_QUINT,
        }),
      ]);
      activeDrawerAnim = anim;
      anim.start(({ finished }) => {
        if (finished && gen === animGen) {
          activeDrawerAnim = null;
          props.afterOpenChange?.(true);
        }
      });
    } else if (mounted()) {
      pullParentOnce();
      if (!useMotion) {
        maskOpacity.set(0);
        slideOffset.set(1);
        activeDrawerAnim = null;
        mounted.set(false);
        props.afterOpenChange?.(false);
        return;
      }
      const anim = Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 0,
          duration: 300,
          easing: EASE_DRAWER_LEAVE,
        }),
        Animated.timing(slideOffset, {
          toValue: 1,
          duration: 300,
          easing: EASE_DRAWER_LEAVE,
        }),
      ]);
      activeDrawerAnim = anim;
      anim.start(({ finished }) => {
        if (finished && gen === animGen && !props.open) {
          activeDrawerAnim = null;
          mounted.set(false);
          props.afterOpenChange?.(false);
        }
      });
    }
  });

  const maskEnabled = () => {
    if (props.mask === false) return false;
    if (isObject(props.mask)) return props.mask.enabled !== false;
    return true;
  };

  const maskClosable = () => {
    if (isObject(props.mask) && props.mask.closable !== undefined) {
      return props.mask.closable;
    }
    return props.maskClosable !== false;
  };

  const resizableCfg = () => (isObject(props.resizable) ? props.resizable : undefined);

  let dragStartSize = 378;

  const applyDragDelta = (rawDelta: number) => {
    const p = placement();
    const delta = p === "left" || p === "top" ? rawDelta : -rawDelta;
    const ws = windowSize();
    const maxAxis = Math.max(120, isHorizontal() ? (ws.width || 1600) : (ws.height || 1200));
    const next = clamp(Math.round(dragStartSize + delta), 120, maxAxis);
    resizedSize.set(next);
    resizableCfg()?.onResize?.(next);
  };

  const throttledDrag = useThrottle(applyDragDelta, 16, { leading: true, trailing: true });

  const resizePan = PanResponder.create({
    onStartShouldSetPanResponder: () => Boolean(props.resizable),
    onMoveShouldSetPanResponder: () => Boolean(props.resizable),
    onPanResponderTerminationRequest: () => false,
    onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: () => {
      isDragging.set(true);
      dragStartSize = numericPanelSize();
      resizableCfg()?.onResizeStart?.();
    },
    onPanResponderMove: (_e, g) => {
      throttledDrag(isHorizontal() ? g.dx : g.dy);
    },
    onPanResponderRelease: (_e, g) => {
      throttledDrag.cancel();
      applyDragDelta(isHorizontal() ? g.dx : g.dy);
      isDragging.set(false);
      resizableCfg()?.onResizeEnd?.();
    },
    onPanResponderTerminate: () => {
      throttledDrag.cancel();
      isDragging.set(false);
      resizableCfg()?.onResizeEnd?.();
    },
  });

  const transformStyle = () => {
    const p = placement();
    const dist = Math.max(numericPanelSize(), 240);
    const pushDir = p === "left" || p === "top" ? 1 : -1;
    const slideDir = p === "left" || p === "top" ? -1 : 1;

    if (p === "left" || p === "right") {
      return [
        {
          translateX: slideOffset.interpolate({
            inputRange: [0, 1],
            outputRange: [0, slideDir * dist],
          }),
        },
        {
          translateX: pushShift.interpolate({
            inputRange: [0, 10000],
            outputRange: [0, pushDir * 10000],
          }),
        },
      ];
    }
    return [
      {
        translateY: slideOffset.interpolate({
          inputRange: [0, 1],
          outputRange: [0, slideDir * dist],
        }),
      },
      {
        translateY: pushShift.interpolate({
          inputRange: [0, 10000],
          outputRange: [0, pushDir * 10000],
        }),
      },
    ];
  };

  const panelPositionStyle = (): ViewStyle => {
    const p = placement();
    const sz = panelSize();
    const t = token();
    if (p === "left") {
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        width: sz,
        maxWidth: "100%",
        boxShadow: t.boxShadowDrawerLeft,
      };
    }
    if (p === "top") {
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: sz,
        maxHeight: "100%",
        boxShadow: t.boxShadowDrawerUp,
      };
    }
    if (p === "bottom") {
      return {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: sz,
        maxHeight: "100%",
        boxShadow: t.boxShadowDrawerDown,
      };
    }
    return {
      position: "absolute",
      top: 0,
      bottom: 0,
      right: 0,
      width: sz,
      maxWidth: "100%",
      boxShadow: t.boxShadowDrawerRight,
    };
  };

  const draggerStyle = (): ViewStyle => {
    const p = placement();
    const base: ViewStyle = {
      position: "absolute",
      zIndex: 2,
      backgroundColor: isDragging() ? token().colorPrimary : "transparent",
      cursor: isHorizontal() ? "ew-resize" : "ns-resize",
    };
    if (p === "left") return { ...base, top: 0, bottom: 0, right: 0, width: 4 };
    if (p === "right") return { ...base, top: 0, bottom: 0, left: 0, width: 4 };
    if (p === "top") return { ...base, left: 0, right: 0, bottom: 0, height: 4 };
    return { ...base, left: 0, right: 0, top: 0, height: 4 };
  };

  return (
    <DrawerContext.Provider value={childCtx}>
      <If when={mounted() || (keepAlive() && hasOpenedOnce())}>
        <Overlay
          style={{
            display: mounted() ? "flex" : "none",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: props.zIndex ?? token().zIndexPopupBase,
            pointerEvents: props.open ? undefined : "none",
          }}
          onCancel={() => {
            if (props.open && props.keyboard !== false) props.onClose?.();
          }}
        >
          <View
            class={cx(
              props.class,
              props.rootClass,
              sem().classes.root,
            )}
            style={mergeStyles(
              {
                flex: 1,
                width: "100%",
                height: "100%",
                position: "relative",
                pointerEvents: !props.open ? "none" : maskEnabled() ? "auto" : "box-none",
              },
              sem().styles.root,
              props.style,
            )}
          >
            <If when={maskEnabled()}>
              <View
                class={sem().classes.mask}
                onPress={() => {
                  if (props.open && maskClosable()) props.onClose?.();
                }}
                style={mergeStyles(
                  {
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: token().colorBgMask,
                    opacity: maskOpacity,
                  },
                  props.maskStyle,
                  sem().styles.mask,
                )}
              />
            </If>

            <View
              ref={(el) => {
                wrapperRef = el;
                if (props.open) el?.focus?.();
              }}
              focusable
              role="dialog"
              class={sem().classes.wrapper}
              style={mergeStyles(
                panelPositionStyle(),
                {
                  transform: transformStyle(),
                  pointerEvents: props.open ? "auto" : "none",
                },
                props.contentWrapperStyle,
                props.drawerStyle,
                sem().styles.wrapper,
              )}
            >
              <PurePanel
                title={props.title}
                extra={props.extra}
                footer={props.footer}
                closable={props.closable}
                closeIcon={props.closeIcon}
                loading={props.loading}
                onClose={() => props.onClose?.()}
                headerStyle={props.headerStyle}
                bodyStyle={props.bodyStyle}
                footerStyle={props.footerStyle}
                classes={sem().classes}
                styles={sem().styles}
              >
                {props.children}
              </PurePanel>

              <If when={Boolean(props.resizable)}>
                <View
                  class={sem().classes.dragger}
                  hoverStyle={{ backgroundColor: token().colorPrimaryBorderHover }}
                  {...resizePan.panHandlers}
                  style={mergeStyles(draggerStyle(), sem().styles.dragger)}
                />
              </If>
            </View>
          </View>
        </Overlay>
      </If>
    </DrawerContext.Provider>
  );
}

export const DrawerWithSub = Object.assign(DrawerComponent, {
  PurePanel,
});

export { DrawerWithSub as Drawer, DrawerWithSub as default };
