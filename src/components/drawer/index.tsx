import { Animated, context, createAnimatedValue, Easing, effect, Overlay, Scroll, signal, View } from "nsh";
import type { GestureResponderEvent, JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { clamp, cx, mergeStyles, parseSize, toNumber } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Icon } from "../icon";

export type DrawerPlacement = "top" | "right" | "bottom" | "left";
export type DrawerSizeType = "default" | "large";

export interface PushState {
  distance: string | number;
}

export interface DrawerResizableConfig {
  onResize?: (size: number) => void;
  onResizeStart?: () => void;
  onResizeEnd?: () => void;
}

export interface DrawerSemanticClassNames {
  root?: string;
  mask?: string;
  header?: string;
  title?: string;
  extra?: string;
  section?: string;
  body?: string;
  footer?: string;
  wrapper?: string;
  dragger?: string;
  close?: string;
}

export interface DrawerSemanticStyles {
  root?: StyleProp<ViewStyle>;
  mask?: StyleProp<ViewStyle>;
  header?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  extra?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
  footer?: StyleProp<ViewStyle>;
  wrapper?: StyleProp<ViewStyle>;
  dragger?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
}

export type DrawerClassNamesType = SemanticClassNamesType<DrawerProps, keyof DrawerSemanticClassNames>;
export type DrawerStylesType = DrawerSemanticStyles | ((info: { props: DrawerProps }) => DrawerSemanticStyles);

export type DrawerClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      placement?: "start" | "end";
      "aria-label"?: string;
    };

export type DrawerMaskType =
  | boolean
  | {
      enabled?: boolean;
      closable?: boolean;
      blur?: boolean;
    };

export interface DrawerProps {
  open?: boolean;
  placement?: DrawerPlacement;
  title?: JSX.Element;
  extra?: JSX.Element;
  footer?: JSX.Element;
  width?: number | string;
  height?: number | string;
  size?: DrawerSizeType | number | string;
  closable?: DrawerClosableType;
  closeIcon?: JSX.Element;
  mask?: DrawerMaskType;
  /** @deprecated Please use `mask.closable` instead */
  maskClosable?: boolean;
  keyboard?: boolean;
  loading?: boolean;
  resizable?: boolean | DrawerResizableConfig;
  push?: boolean | PushState;
  zIndex?: number;
  destroyOnHidden?: boolean;
  /** @deprecated Please use `destroyOnHidden` instead */
  destroyOnClose?: boolean;
  onClose?: () => void;
  afterOpenChange?: (open: boolean) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  headerStyle?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  footerStyle?: StyleProp<ViewStyle>;
  maskStyle?: StyleProp<ViewStyle>;
  drawerStyle?: StyleProp<ViewStyle>;
  contentWrapperStyle?: StyleProp<ViewStyle>;
  classes?: DrawerClassNamesType;
  styles?: DrawerStylesType;
  children?: JSX.Element;
}

interface DrawerContextValue {
  push: () => void;
  pull: () => void;
}

const DrawerContext = context<DrawerContextValue | null>(null);

function LoadingSkeleton(): JSX.Element {
  const { token } = useToken();
  const pulse: Partial<ViewStyle> = {
    backgroundColor: token().colorFill,
    borderRadius: token().borderRadiusXS,
    height: 16,
    animationName: "pulse",
    animationDuration: 1500,
    animationTimingFunction: "ease-in-out",
    animationIterationCount: "infinite",
  };
  return (
    <View style={{ gap: token().marginMD }}>
      <View style={{ ...pulse, width: "38%" }} />
      <View style={{ ...pulse, width: "100%" }} />
      <View style={{ ...pulse, width: "100%" }} />
      <View style={{ ...pulse, width: "61%" }} />
      <View style={{ ...pulse, width: "100%", marginTop: token().marginSM }} />
      <View style={{ ...pulse, width: "80%" }} />
    </View>
  );
}

export interface DrawerPurePanelProps {
  title?: JSX.Element;
  extra?: JSX.Element;
  footer?: JSX.Element;
  closable?: DrawerClosableType;
  closeIcon?: JSX.Element;
  loading?: boolean;
  onClose?: () => void;
  headerStyle?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  footerStyle?: StyleProp<ViewStyle>;
  classes?: DrawerSemanticClassNames;
  styles?: DrawerSemanticStyles;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export function PurePanel(props: DrawerPurePanelProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();

  const isClosable = () => props.closable !== false && props.closeIcon !== false;
  const closableCfg = () => (props.closable && typeof props.closable === "object" ? props.closable : undefined);
  const closePlacement = () => closableCfg()?.placement ?? "start";
  const hasHeader = () =>
    isClosable() ||
    (props.title !== undefined && props.title !== null && props.title !== false) ||
    (props.extra !== undefined && props.extra !== null && props.extra !== false);

  const renderCloseBtn = () => (
    <Button
      disabled={closableCfg()?.disabled}
      accessibilityLabel={closableCfg()?.["aria-label"] ?? locale().global.close}
      onPress={() => props.onClose?.()}
      hitSlop={6}
      class={props.classes?.close}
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
        },
        props.styles?.close,
      )}
    >
      {props.closeIcon !== undefined ? (
        renderNode(props.closeIcon, { color: token().colorIcon, fontSize: token().fontSizeLG })
      ) : closableCfg()?.closeIcon !== undefined ? (
        renderNode(closableCfg()?.closeIcon, { color: token().colorIcon, fontSize: token().fontSizeLG })
      ) : (
        <Icon name="close" size={token().fontSizeIcon + 2} color={token().colorIcon} />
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
        style={mergeStyles({ flex: 1, minHeight: 0 }, props.bodyStyle, props.styles?.body)}
        contentStyle={{ padding: token().paddingLG }}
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

export function Drawer(props: DrawerProps): JSX.Element {
  const { token } = useToken();
  const parentDrawer = DrawerContext();
  const sem = (): { classes: DrawerSemanticClassNames; styles: DrawerSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  });

  const placement = (): DrawerPlacement => props.placement ?? "right";
  const isHorizontal = () => placement() === "left" || placement() === "right";

  const mounted = signal(Boolean(props.open));
  const pushed = signal(false);
  const resizedSize = signal<number | undefined>(undefined);
  const isDragging = signal(false);

  const maskOpacity = createAnimatedValue(props.open ? 1 : 0);
  const slideOffset = createAnimatedValue(props.open ? 0 : 1);
  const pushShift = createAnimatedValue(0);

  let animGen = 0;

  const baseSize = (): number | `${number}%` => {
    const explicit = isHorizontal() ? props.width : props.height;
    if (explicit !== undefined) return parseSize(explicit, 378) ?? 378;
    if (typeof props.size === "number") return props.size;
    if (typeof props.size === "string") {
      if (props.size === "large") return 736;
      if (props.size === "default") return 378;
      return parseSize(props.size, 378) ?? 378;
    }
    return 378;
  };

  const panelSize = () => resizedSize() ?? baseSize();

  const numericPanelSize = () => {
    const s = panelSize();
    return typeof s === "number" ? s : toNumber(s, 378);
  };

  const pushDistance = () => {
    if (props.push === false) return 0;
    if (props.push && typeof props.push === "object") return toNumber(props.push.distance, 180);
    return 180;
  };

  const childCtx: DrawerContextValue = {
    push() {
      pushed.set(true);
      Animated.timing(pushShift, {
        toValue: pushDistance(),
        duration: 280,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      }).start();
    },
    pull() {
      pushed.set(false);
      Animated.timing(pushShift, {
        toValue: 0,
        duration: 240,
        easing: Easing.bezier(0.23, 1, 0.32, 1),
      }).start();
    },
  };

  effect(() => {
    const isOpen = Boolean(props.open);
    const gen = ++animGen;

    if (isOpen) {
      if (!mounted()) {
        maskOpacity.set(0);
        slideOffset.set(1);
        mounted.set(true);
      }
      parentDrawer?.push();
      Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 1,
          duration: 260,
          easing: Easing.bezier(0.23, 1, 0.32, 1),
        }),
        Animated.timing(slideOffset, {
          toValue: 0,
          duration: 280,
          easing: Easing.bezier(0.23, 1, 0.32, 1),
        }),
      ]).start(({ finished }) => {
        if (finished && gen === animGen) props.afterOpenChange?.(true);
      });
    } else if (mounted()) {
      parentDrawer?.pull();
      Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 0,
          duration: 200,
          easing: Easing.bezier(0.7, 0.3, 0.1, 1),
        }),
        Animated.timing(slideOffset, {
          toValue: 1,
          duration: 220,
          easing: Easing.bezier(0.7, 0.3, 0.1, 1),
        }),
      ]).start(({ finished }) => {
        if (finished && gen === animGen && !props.open) {
          mounted.set(false);
          props.afterOpenChange?.(false);
        }
      });
    }
  });

  const maskEnabled = () => {
    if (props.mask === false) return false;
    if (props.mask && typeof props.mask === "object") return props.mask.enabled !== false;
    return true;
  };

  const maskClosable = () => {
    if (props.mask && typeof props.mask === "object" && props.mask.closable !== undefined) {
      return props.mask.closable;
    }
    return props.maskClosable !== false;
  };

  const resizableCfg = () => (props.resizable && typeof props.resizable === "object" ? props.resizable : undefined);

  let dragStartPos = 0;
  let dragStartSize = 378;

  const onDragGrant = (e: GestureResponderEvent) => {
    isDragging.set(true);
    dragStartPos = isHorizontal() ? e.pageX : e.pageY;
    dragStartSize = numericPanelSize();
    resizableCfg()?.onResizeStart?.();
    return true;
  };

  const onDragMove = (e: GestureResponderEvent) => {
    const cur = isHorizontal() ? e.pageX : e.pageY;
    const p = placement();
    const delta = p === "left" || p === "top" ? cur - dragStartPos : dragStartPos - cur;
    const next = clamp(Math.round(dragStartSize + delta), 120, 1600);
    resizedSize.set(next);
    resizableCfg()?.onResize?.(next);
  };

  const onDragEnd = () => {
    isDragging.set(false);
    resizableCfg()?.onResizeEnd?.();
  };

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
            inputRange: [0, 1000],
            outputRange: [0, pushDir * 1000],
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
          inputRange: [0, 1000],
          outputRange: [0, pushDir * 1000],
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
    if (p === "left") return { ...base, top: 0, bottom: 0, right: 0, width: 6 };
    if (p === "right") return { ...base, top: 0, bottom: 0, left: 0, width: 6 };
    if (p === "top") return { ...base, left: 0, right: 0, bottom: 0, height: 6 };
    return { ...base, left: 0, right: 0, top: 0, height: 6 };
  };

  return (
    <DrawerContext.Provider value={childCtx}>
      <If when={mounted()}>
        <Overlay
          style={{
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: props.zIndex ?? 1000,
          }}
          onCancel={() => {
            if (props.keyboard !== false) props.onClose?.();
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
                pointerEvents: maskEnabled() ? "auto" : "box-none",
              },
              sem().styles.root,
              props.style,
            )}
          >
            <If when={maskEnabled()}>
              <View
                class={sem().classes.mask}
                onPress={() => {
                  if (maskClosable()) props.onClose?.();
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
              class={sem().classes.wrapper}
              style={mergeStyles(
                panelPositionStyle(),
                {
                  transform: transformStyle(),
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
                  onStartShouldSetResponder={() => true}
                  onResponderGrant={onDragGrant}
                  onResponderMove={onDragMove}
                  onResponderRelease={onDragEnd}
                  onResponderTerminate={onDragEnd}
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

export const DrawerWithSub = Object.assign(Drawer, {
  PurePanel,
});

export { DrawerWithSub as default };
