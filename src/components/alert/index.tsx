import { Animated, createAnimatedValue, Easing, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Icon, IconColorContext, type IconName } from "../icon";

export type AlertType = "success" | "info" | "warning" | "error";
export type AlertVariant = "filled" | "outlined";

export interface AlertSemanticClassNames {
  root?: string;
  icon?: string;
  section?: string;
  title?: string;
  description?: string;
  actions?: string;
  close?: string;
}

export interface AlertSemanticStyles {
  root?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  description?: StyleProp<TextStyle>;
  actions?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
}

export type AlertClassNamesType = SemanticClassNamesType<AlertProps, keyof AlertSemanticClassNames>;
export type AlertStylesType = AlertSemanticStyles | ((info: { props: AlertProps }) => AlertSemanticStyles);

export type AlertClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
      onClose?: () => void;
      afterClose?: () => void;
    };

export interface AlertProps {
  /** Type of Alert styles */
  type?: AlertType;
  /** Visual variant. `filled` uses a borderless fill, `outlined` renders a colored border. */
  variant?: AlertVariant;
  /** Whether Alert can be closed */
  closable?: AlertClosableType;
  /** Content of Alert */
  title?: JSX.Element;
  /** @deprecated please use `title` instead */
  message?: JSX.Element;
  /** Additional content of Alert */
  description?: JSX.Element;
  /** Trigger when closing animation ends */
  afterClose?: () => void;
  /** Callback when Alert is closed */
  onClose?: () => void;
  /** Whether to show icon */
  showIcon?: boolean;
  /** Custom icon */
  icon?: JSX.Element;
  /** Custom close icon */
  closeIcon?: JSX.Element;
  /** Customized action area */
  action?: JSX.Element;
  /** Whether to show as top banner */
  banner?: boolean;
  role?: string;
  id?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: AlertClassNamesType;
  styles?: AlertStylesType;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export function Alert(props: AlertProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const closed = signal(false);
  const closing = signal(false);
  const opacity = createAnimatedValue(1);
  const scaleY = createAnimatedValue(1);

  const sem = (): { classes: AlertSemanticClassNames; styles: AlertSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  });

  const resolvedType = (): AlertType => {
    if (props.type) return props.type;
    return props.banner ? "warning" : "info";
  };

  const resolvedShowIcon = (): boolean => {
    if (props.showIcon !== undefined) return props.showIcon;
    return Boolean(props.banner);
  };

  const resolvedVariant = (): AlertVariant => props.variant ?? "outlined";

  const hasTitle = () => props.title !== undefined || props.message !== undefined;
  const titleNode = () => (props.title !== undefined ? props.title : props.message);
  const hasDescription = () =>
    props.description !== undefined && props.description !== null && props.description !== false && props.description !== "";

  const isClosable = () => {
    if (props.closable === true) return true;
    if (props.closable && typeof props.closable === "object") return true;
    if (props.closeIcon !== undefined && props.closeIcon !== false && props.closable !== false) return true;
    return false;
  };

  const closableConfig = () =>
    props.closable && typeof props.closable === "object" ? props.closable : undefined;

  const palette = () => {
    const t = token();
    switch (resolvedType()) {
      case "success":
        return {
          bg: t.colorSuccessBg,
          border: t.colorSuccessBorder,
          icon: t.colorSuccess,
          iconName: (hasDescription() ? "check-circle" : "check-circle-filled") as IconName,
        };
      case "warning":
        return {
          bg: t.colorWarningBg,
          border: t.colorWarningBorder,
          icon: t.colorWarning,
          iconName: (hasDescription() ? "exclamation-circle" : "exclamation-circle-filled") as IconName,
        };
      case "error":
        return {
          bg: t.colorErrorBg,
          border: t.colorErrorBorder,
          icon: t.colorError,
          iconName: (hasDescription() ? "close-circle" : "close-circle-filled") as IconName,
        };
      case "info":
      default:
        return {
          bg: t.colorInfoBg,
          border: t.colorInfoBorder,
          icon: t.colorInfo,
          iconName: (hasDescription() ? "info-circle" : "info-circle-filled") as IconName,
        };
    }
  };

  const handleClose = () => {
    if (closing() || closed()) return;
    if (closableConfig()?.disabled) return;
    closing.set(true);
    props.onClose?.();
    closableConfig()?.onClose?.();
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        easing: Easing.bezier(0.78, 0.14, 0.15, 0.86),
      }),
      Animated.timing(scaleY, {
        toValue: 0.92,
        duration: 200,
        easing: Easing.bezier(0.78, 0.14, 0.15, 0.86),
      }),
    ]).start(({ finished }) => {
      if (finished) {
        closed.set(true);
        props.afterClose?.();
        closableConfig()?.afterClose?.();
      }
    });
  };

  const resolvedCloseIcon = () => {
    if (props.closeIcon !== undefined) return props.closeIcon;
    if (closableConfig()?.closeIcon !== undefined) return closableConfig()?.closeIcon;
    return <Icon name="close" size={token().fontSizeIcon} color={token().colorIcon} />;
  };

  return (
    <If when={!closed()}>
      <View
        testID={props.id}
        role="alert"
        class={cx(
          props.class,
          props.rootClass,
          sem().classes.root,
        )}
        onPress={props.onClick}
        onMouseEnter={props.onMouseEnter}
        onMouseLeave={props.onMouseLeave}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: hasDescription() ? "flex-start" : "center",
            backgroundColor: palette().bg,
            borderWidth: props.banner || resolvedVariant() === "filled" ? 0 : token().lineWidth,
            borderColor: palette().border,
            borderStyle: "solid",
            borderRadius: props.banner ? 0 : token().borderRadiusLG,
            paddingVertical: hasDescription() ? 20 : token().paddingXS,
            paddingHorizontal: hasDescription() ? 24 : 12,
            gap: hasDescription() ? token().marginSM : token().marginXS,
            opacity,
            transform: [{ scaleY }],
          },
          sem().styles.root,
          props.style,
        )}
      >
        <If when={resolvedShowIcon()}>
          <View
            class={sem().classes.icon}
            style={mergeStyles(
              {
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                marginTop: hasDescription() ? 2 : 0,
              },
              sem().styles.icon,
            )}
          >
            <IconColorContext.Provider value={() => palette().icon}>
              {props.icon !== undefined ? (
                renderNode(props.icon, { fontSize: hasDescription() ? 24 : token().fontSizeLG, color: palette().icon })
              ) : (
                <Icon
                  name={palette().iconName}
                  size={hasDescription() ? 24 : token().fontSize + 2}
                  color={palette().icon}
                />
              )}
            </IconColorContext.Provider>
          </View>
        </If>

        <View
          class={sem().classes.section}
          style={mergeStyles(
            {
              flex: 1,
              minWidth: 0,
              flexDirection: "column",
              gap: hasDescription() && hasTitle() ? token().marginXS : 0,
            },
            sem().styles.section,
          )}
        >
          <If when={hasTitle()}>
            {renderNode(
              titleNode(),
              mergeStyles(
                {
                  color: token().colorText,
                  fontSize: hasDescription() ? token().fontSizeLG : token().fontSize,
                  lineHeight: hasDescription()
                    ? Math.round(token().fontSizeLG * token().lineHeightLG)
                    : Math.round(token().fontSize * token().lineHeight),
                },
                sem().styles.title as StyleProp<TextStyle>,
              ),
              sem().classes.title,
            )}
          </If>
          <If when={hasDescription()}>
            {renderNode(
              props.description,
              mergeStyles(
                {
                  color: token().colorText,
                  fontSize: token().fontSize,
                  lineHeight: Math.round(token().fontSize * token().lineHeight),
                },
                sem().styles.description as StyleProp<TextStyle>,
              ),
              sem().classes.description,
            )}
          </If>
        </View>

        <If when={props.action !== undefined && props.action !== null && props.action !== false}>
          <View
            class={sem().classes.actions}
            style={mergeStyles(
              {
                flexShrink: 0,
                flexDirection: "row",
                alignItems: "center",
                gap: token().marginXS,
              },
              sem().styles.actions,
            )}
          >
            {renderNode(props.action, { fontSize: token().fontSize, color: token().colorText })}
          </View>
        </If>

        <If when={isClosable()}>
          <Button
            disabled={closableConfig()?.disabled}
            accessibilityLabel={closableConfig()?.["aria-label"] ?? locale().global.close}
            onPress={handleClose}
            hitSlop={4}
            class={sem().classes.close}
            hoverStyle={{ opacity: 0.78 }}
            disabledStyle={{ opacity: 0.4, cursor: "not-allowed" }}
            style={mergeStyles(
              {
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                padding: 2,
                borderRadius: token().borderRadiusSM,
                cursor: "pointer",
                marginTop: hasDescription() ? 2 : 0,
              },
              sem().styles.close,
            )}
          >
            {renderNode(resolvedCloseIcon(), {
              fontSize: token().fontSizeSM,
              color: token().colorIcon,
            })}
          </Button>
        </If>
      </View>
    </If>
  );
}

export default Alert;
