import { computed, context, openUrl, Text, View } from "nsh";
import type { JSX, MouseEvent as NshMouseEvent, PressEvent, ScrollRef, StyleProp, TextStyle, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { TransitionBox } from "../_internal";
import { isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { Icon } from "../icon";

export type FloatButtonType = "default" | "primary";
export type FloatButtonShape = "circle" | "square";
export type FloatButtonGroupTrigger = "click" | "hover";
export type FloatButtonPlacement = "top" | "left" | "right" | "bottom";
export type FloatButtonSemanticName = "root" | "icon" | "content";
export type FloatButtonGroupSemanticName =
  | "root"
  | "list"
  | "item"
  | "itemIcon"
  | "itemContent"
  | "trigger"
  | "triggerIcon"
  | "triggerContent";

export interface FloatButtonBadgeProps {
  count?: number;
  dot?: boolean;
  overflowCount?: number;
  color?: string;
  showZero?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export interface FloatButtonGroupContextValue {
  shape: () => FloatButtonShape;
  inGroup: boolean;
}

export const FloatButtonGroupContext = context<FloatButtonGroupContextValue | null>(null);

export interface FloatButtonProps {
  icon?: JSX.Element;
  /** @deprecated Use `content` instead */
  description?: JSX.Element;
  content?: JSX.Element;
  type?: FloatButtonType;
  shape?: FloatButtonShape;
  tooltip?: JSX.Element;
  href?: string;
  target?: "_self" | "_blank" | "_parent" | "_top" | string;
  badge?: FloatButtonBadgeProps;
  disabled?: boolean;
  ariaLabel?: string;
  accessibilityLabel?: string;
  classes?: SemanticClassNamesType<FloatButtonProps, FloatButtonSemanticName>;
  styles?: SemanticStylesType<FloatButtonProps, FloatButtonSemanticName, ViewStyle | TextStyle>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onClick?: (e?: PressEvent) => void;
  onPress?: (e?: PressEvent) => void;
  onMouseEnter?: (e: NshMouseEvent) => void;
  onMouseLeave?: (e: NshMouseEvent) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export interface FloatButtonGroupProps extends Omit<FloatButtonProps, "classes" | "styles"> {
  trigger?: FloatButtonGroupTrigger;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeIcon?: JSX.Element;
  placement?: FloatButtonPlacement;
  classes?: SemanticClassNamesType<FloatButtonGroupProps, FloatButtonGroupSemanticName>;
  styles?: SemanticStylesType<FloatButtonGroupProps, FloatButtonGroupSemanticName, ViewStyle | TextStyle>;
  children?: JSX.Element;
}

export interface BackTopProps extends Omit<FloatButtonProps, "target"> {
  visibilityHeight?: number;
  duration?: number;
  /** Optional scroll view ref to scroll to top on press */
  scrollRef?: ScrollRef | null | (() => ScrollRef | null | undefined);
  /** Optional reactive scroll offset to toggle visibility against `visibilityHeight` */
  scrollTop?: number;
  showProgress?: boolean;
}

function renderBadge(badge: FloatButtonBadgeProps | undefined, errorColor: string): JSX.Element {
  if (!badge) return null;
  if (badge.dot) {
    return (
      <View
        class={badge.class}
        style={mergeStyles(
          {
            position: "absolute",
            top: 4,
            right: 4,
            width: 8,
            height: 8,
            borderRadius: 4,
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
          backgroundColor: badge.color ?? errorColor,
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        },
        badge.style,
      )}
    >
      <Text style={{ color: "#ffffff", fontSize: 11, fontWeight: 500, lineHeight: 14 }}>
        {label}
      </Text>
    </View>
  );
}

function FloatButtonComponent(props: FloatButtonProps): JSX.Element {
  const { token } = useToken();
  const groupCtx = FloatButtonGroupContext();

  const shape = computed<FloatButtonShape>(() => props.shape ?? groupCtx?.shape() ?? "circle");
  const isPrimary = computed(() => props.type === "primary");
  const isDisabled = computed(() => Boolean(props.disabled));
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
    if (props.href) {
      openUrl(props.href).catch(() => {});
    }
    props.onClick?.(e);
    props.onPress?.(e);
  };

  const inGroup = Boolean(groupCtx?.inGroup);

  const rootStyle = computed<ViewStyle>(() => {
    const t = token();
    const isCircle = shape() === "circle";
    return {
      position: inGroup ? "relative" : "fixed",
      right: inGroup ? undefined : 24,
      bottom: inGroup ? undefined : 48,
      width: 40,
      minHeight: 40,
      paddingVertical: hasLabel() ? 6 : 0,
      paddingHorizontal: 4,
      borderRadius: isCircle ? 20 : t.borderRadiusLG,
      backgroundColor: bg(),
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
      zIndex: inGroup ? undefined : 99,
      cursor: isDisabled() ? "not-allowed" : "pointer",
      boxShadow: t.isDark
        ? "0 6px 16px rgba(0, 0, 0, 0.36)"
        : "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05)",
      transitionProperty: "all",
      transitionDuration: 150,
    };
  });

  const hoverStyle = computed<ViewStyle>(() => {
    if (isDisabled()) return {};
    const t = token();
    return {
      backgroundColor: isPrimary() ? t.colorPrimaryHover : t.isDark ? "#2b2b2b" : "#f5f5f5",
    };
  });

  const activeStyle = computed<ViewStyle>(() => {
    if (isDisabled()) return {};
    const t = token();
    return {
      backgroundColor: isPrimary() ? t.colorPrimaryActive : t.isDark ? "#353535" : "#ebebeb",
    };
  });

  return (
    <View
      role={props.href ? "link" : "button"}
      disabled={isDisabled()}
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
            ? renderNode(props.icon, { fontSize: 18, color: fg() })
            : <Icon name="file-text" size={18} color={fg()} />}
        </View>
      </If>
      <If when={hasLabel()}>
        <View class={sem().classes.content}>
          {renderNode(
            labelNode(),
            mergeStyles<TextStyle>(
              { fontSize: 12, color: fg(), textAlign: "center", lineHeight: 14 },
              sem().styles.content as StyleProp<TextStyle>,
            ),
          )}
        </View>
      </If>
      {renderBadge(props.badge, token().colorError)}
    </View>
  );
}

export function FloatButtonGroup(props: FloatButtonGroupProps): JSX.Element {
  const { token } = useToken();

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => props.onOpenChange?.(next),
  });

  const shape = computed<FloatButtonShape>(() => props.shape ?? "circle");
  const placement = computed<FloatButtonPlacement>(() => props.placement ?? "top");
  const triggerMode = computed<FloatButtonGroupTrigger | undefined>(() => props.trigger);
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const ctxValue: FloatButtonGroupContextValue = {
    shape,
    inGroup: true,
  };

  const listPositionStyle = computed<ViewStyle>(() => {
    const p = placement();
    const isHoriz = p === "left" || p === "right";
    const base: ViewStyle = {
      position: "absolute",
      display: "flex",
      flexDirection: isHoriz ? "row" : "column",
      gap: 12,
      zIndex: 99,
    };
    if (p === "top") return { ...base, bottom: 52, left: 0 };
    if (p === "bottom") return { ...base, top: 52, left: 0 };
    if (p === "left") return { ...base, right: 52, top: 0 };
    return { ...base, left: 52, top: 0 };
  });

  const animMode = () => {
    const p = placement();
    if (p === "top") return "slide-up" as const;
    if (p === "bottom") return "slide-down" as const;
    if (p === "left") return "slide-left" as const;
    return "slide-right" as const;
  };

  const isStaticGroup = computed(() => !triggerMode());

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
            right: 24,
            bottom: 48,
            flexDirection: "column",
            alignItems: "center",
            gap: isStaticGroup() ? 8 : 0,
            zIndex: 99,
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
                  overflow: shape() === "circle" ? undefined : "hidden",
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
                  duration={180}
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
                    ? (props.closeIcon ?? <Icon name="close" size={18} color={props.type === "primary" ? token().colorTextLightSolid : token().colorText} />)
                    : (props.icon ?? <Icon name="file-text" size={18} color={props.type === "primary" ? token().colorTextLightSolid : token().colorText} />)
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
  const visible = computed<boolean>(() => {
    const threshold = props.visibilityHeight ?? 400;
    if (props.scrollTop === undefined) return true;
    return props.scrollTop >= threshold;
  });

  const handlePress = (e?: PressEvent) => {
    const rawRef = typeof props.scrollRef === "function" ? props.scrollRef() : props.scrollRef;
    rawRef?.scrollTo({ y: 0, animated: (props.duration ?? 450) > 0 });
    props.onClick?.(e);
    props.onPress?.(e);
  };

  return (
    <If when={visible()}>
      <FloatButtonComponent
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
        style={props.style}
        testID={props.testID}
        icon={
          props.icon ?? (
            <Icon
              name="vertical-align-top"
              size={18}
              color={props.type === "primary" ? token().colorTextLightSolid : token().colorText}
            />
          )
        }
        onClick={handlePress}
      />
    </If>
  );
}

export const FloatButton = Object.assign(FloatButtonComponent, {
  Group: FloatButtonGroup,
  BackTop,
});

export default FloatButton;
