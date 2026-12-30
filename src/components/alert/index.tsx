import { cleanup, computed, signal, View } from "nsh";
import type { AccessibilityRole, JSX, StyleProp, TextStyle, ViewRef } from "nsh";
import { Button } from "nsh/base";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { CheckCircleFilled, CloseCircleFilled, Close, ExclamationCircleFilled, InfoCircleFilled, renderTintedNode } from "../_icons";
import type { AlertType, AlertVariant, AlertSemanticClassNames, AlertSemanticStyles, AlertProps } from "./types";

export type { AlertType, AlertVariant, AlertSemanticClassNames, AlertSemanticStyles, AlertClassNamesType, AlertStylesType, AlertClosableType, AlertProps } from "./types";

export function Alert(props: AlertProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const closed = signal(false);
  const closing = signal(false);
  const closeHover = signal(false);
  const rootRef = signal<ViewRef | null>(null);
  let closeTimer: ReturnType<typeof setTimeout> | null = null;
  cleanup(() => {
    if (closeTimer !== null) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  });

  const sem = computed((): { classes: AlertSemanticClassNames; styles: AlertSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  }));

  const resolvedType = (): AlertType => {
    if (props.type) return props.type;
    return props.banner ? "warning" : "info";
  };

  const resolvedShowIcon = (): boolean => {
    if (props.showIcon !== undefined) return props.showIcon;
    return Boolean(props.banner);
  };

  const resolvedVariant = (): AlertVariant => props.variant ?? "outlined";

  const isNotEmpty = (v: unknown) => v !== undefined && v !== null && v !== false && v !== "";
  const hasTitle = () => isNotEmpty(props.title) || isNotEmpty(props.message);
  const titleNode = () => (props.title !== undefined ? props.title : props.message);
  const hasDescription = () => isNotEmpty(props.description);

  const isClosable = () => {
    if (props.closable === true) return props.closeIcon !== null && props.closeIcon !== false;
    if (props.closable && typeof props.closable === "object") {
      return props.closable.closeIcon !== null && props.closable.closeIcon !== false && props.closeIcon !== null && props.closeIcon !== false;
    }
    if (props.closeIcon !== undefined && props.closeIcon !== null && props.closeIcon !== false && props.closable !== false) return true;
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
          iconName: "check-circle-filled" as const,
        };
      case "warning":
        return {
          bg: t.colorWarningBg,
          border: t.colorWarningBorder,
          icon: t.colorWarning,
          iconName: "exclamation-circle-filled" as const,
        };
      case "error":
        return {
          bg: t.colorErrorBg,
          border: t.colorErrorBorder,
          icon: t.colorError,
          iconName: "close-circle-filled" as const,
        };
      case "info":
      default:
        return {
          bg: t.colorInfoBg,
          border: t.colorInfoBorder,
          icon: t.colorInfo,
          iconName: "info-circle-filled" as const,
        };
    }
  };

  const handleClose = () => {
    if (closing() || closed()) return;
    if (closableConfig()?.disabled) return;
    if (token().motion !== false) {
      rootRef()?.animateLayout?.({
        type: "bezier",
        bezier: [0.78, 0.14, 0.15, 0.86],
        duration: 300,
      });
    }
    closing.set(true);
    props.onClose?.();
    closableConfig()?.onClose?.();
    if (token().motion === false) {
      closed.set(true);
      props.afterClose?.();
      closableConfig()?.afterClose?.();
      return;
    }
    closeTimer = setTimeout(() => {
      closeTimer = null;
      closed.set(true);
      props.afterClose?.();
      closableConfig()?.afterClose?.();
    }, 300);
  };

  const resolvedCloseIcon = () => {
    if (props.closeIcon !== undefined) return props.closeIcon;
    if (closableConfig()?.closeIcon !== undefined) return closableConfig()?.closeIcon;
    return (
      <Close
        size={token().fontSizeIcon}
        color={
          closableConfig()?.disabled
            ? token().colorTextDisabled
            : closeHover()
              ? token().colorIconHover
              : token().colorIcon
        }
      />
    );
  };

  return (
    <If when={!closed()}>
      <View
        ref={(el) => rootRef.set(el)}
        testID={props.id}
        role={(props.role ?? "alert") as AccessibilityRole}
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
            borderWidth: props.banner ? 0 : token().lineWidth,
            borderColor: closing() || resolvedVariant() === "filled" ? "transparent" : palette().border,
            borderStyle: "solid",
            borderRadius: props.banner ? 0 : token().borderRadiusLG,
            paddingVertical: closing() ? 0 : (hasDescription() ? 20 : token().paddingXS),
            paddingHorizontal: hasDescription() ? 24 : 12,
            gap: hasDescription() ? token().marginSM : token().marginXS,
            overflow: "hidden",
            opacity: closing() ? 0 : 1,
            height: closing() ? 0 : undefined,
            pointerEvents: closing() ? "none" : "auto",
            transitionProperty: "opacity",
            transitionDuration: token().motion === false ? 0 : 300,
            transitionTimingFunction: "cubic-bezier(0.78, 0.14, 0.15, 0.86)",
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
                marginTop: hasDescription() ? 1 : 0,
              },
              sem().styles.icon,
            )}
          >
            {props.icon !== undefined ? (
              renderTintedNode(props.icon, () => palette().icon, { fontSize: hasDescription() ? 24 : token().fontSize, color: palette().icon })
            ) : (
              (() => {
                const sz = hasDescription() ? 24 : token().fontSize;
                const col = palette().icon;
                switch (palette().iconName) {
                  case "check-circle-filled": return <CheckCircleFilled size={sz} color={col} />;
                  case "exclamation-circle-filled": return <ExclamationCircleFilled size={sz} color={col} />;
                  case "close-circle-filled": return <CloseCircleFilled size={sz} color={col} />;
                  default: return <InfoCircleFilled size={sz} color={col} />;
                }
              })()
            )}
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
                  color: hasDescription() ? token().colorTextHeading : token().colorText,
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
            onMouseEnter={() => closeHover.set(true)}
            onMouseLeave={() => closeHover.set(false)}
            hitSlop={4}
            class={sem().classes.close}
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineOffset: 1,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }}
            disabledStyle={{ cursor: "not-allowed" }}
            style={mergeStyles(
              {
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                marginTop: hasDescription() ? 4 : 0,
                transitionProperty: "color",
                transitionDuration: token().motion === false ? 0 : 200,
              },
              sem().styles.close,
            )}
          >
            {renderNode(resolvedCloseIcon(), {
              fontSize: token().fontSizeIcon,
              color: closeHover() && !closableConfig()?.disabled ? token().colorIconHover : token().colorIcon,
            })}
          </Button>
        </If>
      </View>
    </If>
  );
}

export default Alert;
