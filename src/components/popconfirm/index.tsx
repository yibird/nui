import { cleanup, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { PopupOverlay, TriggerActionContext, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Icon } from "../icon";

export type PopconfirmButtonType = "primary" | "default" | "dashed" | "link" | "text" | "danger";
export type PopconfirmTrigger = "click" | "hover" | "focus";

export interface PopconfirmActionButtonProps {
  disabled?: boolean;
  danger?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface PopconfirmSemanticClassNames {
  root?: string;
  container?: string;
  title?: string;
  content?: string;
  icon?: string;
}

export interface PopconfirmSemanticStyles {
  root?: StyleProp<ViewStyle>;
  container?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  content?: StyleProp<TextStyle>;
  icon?: StyleProp<ViewStyle>;
}

export type PopconfirmClassNamesType = SemanticClassNamesType<PopconfirmProps, keyof PopconfirmSemanticClassNames>;
export type PopconfirmStylesType = PopconfirmSemanticStyles | ((info: { props: PopconfirmProps }) => PopconfirmSemanticStyles);

export interface PopconfirmProps {
  title?: JSX.Element;
  description?: JSX.Element;
  icon?: JSX.Element;
  okText?: JSX.Element;
  cancelText?: JSX.Element;
  okType?: PopconfirmButtonType;
  okButtonProps?: PopconfirmActionButtonProps;
  cancelButtonProps?: PopconfirmActionButtonProps;
  showCancel?: boolean;
  placement?: AntdPlacement;
  trigger?: PopconfirmTrigger | PopconfirmTrigger[];
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  arrow?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void | Promise<unknown>;
  onCancel?: () => void;
  onPopupClick?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: PopconfirmClassNamesType;
  styles?: PopconfirmStylesType;
  children?: JSX.Element;
}

function SmallActionButton(props: {
  variant: "primary" | "default" | "danger" | "dashed" | "link" | "text";
  disabled?: boolean;
  loading?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  children?: JSX.Element;
}): JSX.Element {
  const { token } = useToken();

  const bg = () => {
    const t = token();
    if (props.variant === "danger") return t.colorError;
    if (props.variant === "primary") return t.colorPrimary;
    if (props.variant === "link" || props.variant === "text") return "transparent";
    return t.colorBgContainer;
  };

  const hoverBg = () => {
    const t = token();
    if (props.variant === "danger") return t.colorErrorHover;
    if (props.variant === "primary") return t.colorPrimaryHover;
    if (props.variant === "text") return t.colorBgTextHover;
    if (props.variant === "link") return "transparent";
    return t.colorBgContainer;
  };

  const borderColor = () => {
    const t = token();
    if (props.variant === "danger") return t.colorError;
    if (props.variant === "primary") return t.colorPrimary;
    if (props.variant === "link" || props.variant === "text") return "transparent";
    return t.colorBorder;
  };

  const textColor = () => {
    const t = token();
    if (props.disabled) return t.colorTextDisabled;
    if (props.variant === "primary" || props.variant === "danger") return t.colorWhite;
    if (props.variant === "link") return t.colorLink;
    return t.colorText;
  };

  return (
    <Button
      disabled={props.disabled || props.loading}
      busy={props.loading}
      onPress={props.onPress}
      class={props.class}
      hoverStyle={{
        backgroundColor: hoverBg(),
        borderColor: props.variant === "default" || props.variant === "dashed" ? token().colorPrimaryHover : borderColor(),
      }}
      activeStyle={{ opacity: 0.85 }}
      disabledStyle={{ opacity: 0.55, cursor: "not-allowed" }}
      style={mergeStyles(
        {
          height: token().controlHeightSM,
          paddingHorizontal: 8,
          borderRadius: token().borderRadiusSM,
          borderWidth: props.variant === "link" || props.variant === "text" ? 0 : token().lineWidth,
          borderStyle: props.variant === "dashed" ? "dashed" : "solid",
          borderColor: borderColor(),
          backgroundColor: bg(),
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          cursor: props.disabled || props.loading ? "not-allowed" : "pointer",
        },
        props.style,
      )}
    >
      <If when={props.loading}>
        <Icon name="loading" size={12} color={textColor()} spin />
      </If>
      {renderNode(props.children, {
        fontSize: token().fontSizeSM,
        color: textColor(),
      })}
    </Button>
  );
}

export function Popconfirm(props: PopconfirmProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const sem = (): { classes: PopconfirmSemanticClassNames; styles: PopconfirmSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  });

  const anchorRef = signal<ViewRef | null>(null);
  const confirmLoading = signal(false);

  const [mergedOpen, setMergedOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => props.onOpenChange?.(next),
  });

  const triggers = (): PopconfirmTrigger[] => {
    const tr = props.trigger ?? "click";
    return Array.isArray(tr) ? tr : [tr];
  };

  let hoverTimer: number | undefined;
  const clearHoverTimer = () => {
    if (hoverTimer !== undefined) {
      clearTimeout(hoverTimer);
      hoverTimer = undefined;
    }
  };
  cleanup(clearHoverTimer);

  const setOpenSafe = (next: boolean) => {
    if (props.disabled && next) return;
    setMergedOpen(next);
  };

  const parentTrigger = TriggerActionContext();
  let firedThisTurn = false;
  const handleTriggerPress = () => {
    if (!triggers().includes("click")) return;
    if (props.disabled) return;
    if (firedThisTurn) return;
    firedThisTurn = true;
    queueMicrotask(() => {
      firedThisTurn = false;
    });
    setOpenSafe(!mergedOpen());
  };

  const handleMouseEnter = () => {
    if (!triggers().includes("hover") || props.disabled) return;
    clearHoverTimer();
    setOpenSafe(true);
  };

  const handleMouseLeave = () => {
    if (!triggers().includes("hover")) return;
    clearHoverTimer();
    hoverTimer = setTimeout(() => {
      if (!confirmLoading()) setOpenSafe(false);
    }, 100);
  };

  const handleCancel = () => {
    if (confirmLoading()) return;
    props.onCancel?.();
    setOpenSafe(false);
  };

  const handleConfirm = () => {
    if (confirmLoading()) return;
    const res = props.onConfirm?.();
    if (res && typeof (res as PromiseLike<unknown>).then === "function") {
      confirmLoading.set(true);
      Promise.resolve(res)
        .then(() => {
          confirmLoading.set(false);
          setOpenSafe(false);
        })
        .catch(() => {
          confirmLoading.set(false);
        });
    } else {
      setOpenSafe(false);
    }
  };

  const okVariant = () => {
    if (props.okButtonProps?.danger || props.okType === "danger") return "danger";
    return props.okType ?? "primary";
  };

  const hasDescription = () =>
    props.description !== undefined && props.description !== null && props.description !== false && props.description !== "";

  return (
    <>
      <View
        ref={(el) => anchorRef.set(el)}
        onPress={handleTriggerPress}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{ width: "fit-content" }}
      >
        <TriggerActionContext.Provider
          value={{
            onTriggerPress: () => {
              if (triggers().includes("click")) handleTriggerPress();
              parentTrigger.onTriggerPress?.();
            },
          }}
        >
          {props.children}
        </TriggerActionContext.Provider>
      </View>

      <PopupOverlay
        open={mergedOpen()}
        anchor={anchorRef()}
        placement={props.placement ?? "top"}
        arrow={props.arrow !== false}
        arrowColor={token().colorBgElevated}
        zIndex={1050}
        onPressOutside={() => {
          if (!confirmLoading()) setOpenSafe(false);
        }}
        onCancel={() => {
          if (!confirmLoading()) setOpenSafe(false);
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <View
          onPress={() => props.onPopupClick?.()}
          class={cx(props.class, props.rootClass, sem().classes.root, sem().classes.container)}
          style={mergeStyles(
            {
              backgroundColor: token().colorBgElevated,
              borderRadius: token().borderRadiusLG,
              padding: token().paddingSM,
              minWidth: 180,
              maxWidth: 320,
              boxShadow: token().boxShadowSecondary,
              borderWidth: token().isDark ? token().lineWidth : 0,
              borderColor: token().colorBorderSecondary,
            },
            sem().styles.root,
            sem().styles.container,
            props.style,
          )}
        >
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: token().marginXS }}>
            <If when={props.icon !== null}>
              <View
                class={sem().classes.icon}
                style={mergeStyles({ marginTop: 2, flexShrink: 0 }, sem().styles.icon)}
              >
                {props.icon !== undefined ? (
                  renderNode(props.icon, { fontSize: token().fontSize, color: token().colorWarning })
                ) : (
                  <Icon name="exclamation-circle-filled" size={token().fontSize + 1} color={token().colorWarning} />
                )}
              </View>
            </If>

            <View style={{ flex: 1, minWidth: 0, gap: hasDescription() ? 4 : 0 }}>
              <If when={props.title !== undefined && props.title !== null && props.title !== false}>
                {renderNode(
                  props.title,
                  mergeStyles(
                    {
                      color: token().colorTextHeading,
                      fontSize: token().fontSize,
                      lineHeight: Math.round(token().fontSize * token().lineHeight),
                      fontWeight: hasDescription() ? "600" : "400",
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
                    sem().styles.content as StyleProp<TextStyle>,
                  ),
                  sem().classes.content,
                )}
              </If>
            </View>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: token().marginXS,
              marginTop: token().marginXS + 4,
            }}
          >
            <If when={props.showCancel !== false}>
              <SmallActionButton
                variant={props.cancelButtonProps?.danger ? "danger" : "default"}
                disabled={props.cancelButtonProps?.disabled || confirmLoading()}
                loading={props.cancelButtonProps?.loading}
                class={props.cancelButtonProps?.class}
                style={props.cancelButtonProps?.style}
                onPress={handleCancel}
              >
                {props.cancelText ?? locale().Popconfirm.cancelText}
              </SmallActionButton>
            </If>

            <SmallActionButton
              variant={okVariant()}
              disabled={props.okButtonProps?.disabled}
              loading={props.okButtonProps?.loading || confirmLoading()}
              class={props.okButtonProps?.class}
              style={props.okButtonProps?.style}
              onPress={handleConfirm}
            >
              {props.okText ?? locale().Popconfirm.okText}
            </SmallActionButton>
          </View>
        </View>
      </PopupOverlay>
    </>
  );
}

export default Popconfirm;
