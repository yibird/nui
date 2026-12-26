import { Animated, createAnimatedValue, Easing, effect, Overlay, Scroll, signal, View } from "nsh";
import type { JSX, Signal, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { appOverlayHooks } from "../app";
import { useLocale } from "../config-provider";
import { Icon, type IconName } from "../icon";

export type ModalButtonType = "primary" | "default" | "dashed" | "link" | "text" | "danger";

export interface ModalActionButtonProps {
  disabled?: boolean;
  danger?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface ModalSemanticClassNames {
  root?: string;
  header?: string;
  body?: string;
  footer?: string;
  container?: string;
  title?: string;
  wrapper?: string;
  mask?: string;
  close?: string;
}

export interface ModalSemanticStyles {
  root?: StyleProp<ViewStyle>;
  header?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
  footer?: StyleProp<ViewStyle>;
  container?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  wrapper?: StyleProp<ViewStyle>;
  mask?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
}

export type ModalClassNamesType = SemanticClassNamesType<ModalProps, keyof ModalSemanticClassNames>;
export type ModalStylesType = ModalSemanticStyles | ((info: { props: ModalProps }) => ModalSemanticStyles);

export type ModalClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
      onClose?: () => void;
      afterClose?: () => void;
    };

export type ModalMaskType =
  | boolean
  | {
      enabled?: boolean;
      closable?: boolean;
      blur?: boolean;
    };

export interface ModalFooterExtra {
  OkBtn: () => JSX.Element;
  CancelBtn: () => JSX.Element;
}

export type ModalFooterType =
  | JSX.Element
  | false
  | null
  | ((params: { originNode: JSX.Element; extra: ModalFooterExtra }) => JSX.Element);

export interface ModalProps {
  open?: boolean;
  confirmLoading?: boolean;
  title?: JSX.Element;
  width?: string | number | Record<string, string | number>;
  centered?: boolean;
  closable?: ModalClosableType;
  closeIcon?: JSX.Element;
  mask?: ModalMaskType;
  /** @deprecated Please use `mask.closable` instead */
  maskClosable?: boolean;
  keyboard?: boolean;
  okText?: JSX.Element;
  cancelText?: JSX.Element;
  okType?: ModalButtonType;
  okButtonProps?: ModalActionButtonProps;
  cancelButtonProps?: ModalActionButtonProps;
  footer?: ModalFooterType;
  loading?: boolean;
  zIndex?: number;
  destroyOnHidden?: boolean;
  /** @deprecated Please use `destroyOnHidden` instead */
  destroyOnClose?: boolean;
  onOk?: () => void;
  onCancel?: () => void;
  afterClose?: () => void;
  afterOpenChange?: (open: boolean) => void;
  modalRender?: (node: JSX.Element) => JSX.Element;
  class?: string;
  rootClass?: string;
  wrapClassName?: string;
  style?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  maskStyle?: StyleProp<ViewStyle>;
  classes?: ModalClassNamesType;
  styles?: ModalStylesType;
  children?: JSX.Element;
}

export interface ModalFuncProps {
  class?: string;
  rootClass?: string;
  wrapClassName?: string;
  open?: boolean;
  title?: JSX.Element;
  content?: JSX.Element;
  onOk?: () => unknown;
  onCancel?: () => unknown;
  afterClose?: () => void;
  okButtonProps?: ModalActionButtonProps;
  cancelButtonProps?: ModalActionButtonProps;
  centered?: boolean;
  width?: string | number;
  okText?: JSX.Element;
  okType?: ModalButtonType;
  cancelText?: JSX.Element;
  icon?: JSX.Element;
  mask?: ModalMaskType;
  maskClosable?: boolean;
  zIndex?: number;
  okCancel?: boolean;
  style?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  maskStyle?: StyleProp<ViewStyle>;
  type?: "info" | "success" | "error" | "warn" | "warning" | "confirm";
  keyboard?: boolean;
  closable?: ModalClosableType;
  closeIcon?: JSX.Element;
  footer?: ModalFooterType;
  classes?: ModalClassNamesType;
  styles?: ModalStylesType;
}

export interface ModalFuncHandle {
  destroy: () => void;
  update: (next: ModalFuncProps | ((prev: ModalFuncProps) => ModalFuncProps)) => void;
}

export interface ModalHookAPI {
  info: (config: ModalFuncProps) => ModalFuncHandle;
  success: (config: ModalFuncProps) => ModalFuncHandle;
  error: (config: ModalFuncProps) => ModalFuncHandle;
  warning: (config: ModalFuncProps) => ModalFuncHandle;
  warn: (config: ModalFuncProps) => ModalFuncHandle;
  confirm: (config: ModalFuncProps) => ModalFuncHandle;
}

function ModalButton(props: {
  variant: ModalButtonType;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  children?: JSX.Element;
}): JSX.Element {
  const { token } = useToken();

  const resolved = () => (props.danger ? "danger" : props.variant);

  const bg = () => {
    const t = token();
    const v = resolved();
    if (v === "danger") return t.colorError;
    if (v === "primary") return t.colorPrimary;
    if (v === "link" || v === "text") return "transparent";
    return t.colorBgContainer;
  };

  const hoverBg = () => {
    const t = token();
    const v = resolved();
    if (v === "danger") return t.colorErrorHover;
    if (v === "primary") return t.colorPrimaryHover;
    if (v === "text") return t.colorBgTextHover;
    if (v === "link") return "transparent";
    return t.colorBgContainer;
  };

  const borderColor = () => {
    const t = token();
    const v = resolved();
    if (v === "danger") return t.colorError;
    if (v === "primary") return t.colorPrimary;
    if (v === "link" || v === "text") return "transparent";
    return t.colorBorder;
  };

  const textColor = () => {
    const t = token();
    const v = resolved();
    if (props.disabled) return t.colorTextDisabled;
    if (v === "primary" || v === "danger") return t.colorWhite;
    if (v === "link") return t.colorLink;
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
        borderColor: resolved() === "default" || resolved() === "dashed" ? token().colorPrimaryHover : borderColor(),
      }}
      activeStyle={{ opacity: 0.85 }}
      disabledStyle={{ opacity: 0.55, cursor: "not-allowed" }}
      style={mergeStyles(
        {
          height: token().controlHeight,
          paddingHorizontal: token().paddingSM + 3,
          borderRadius: token().borderRadius,
          borderWidth: resolved() === "link" || resolved() === "text" ? 0 : token().lineWidth,
          borderStyle: resolved() === "dashed" ? "dashed" : "solid",
          borderColor: borderColor(),
          backgroundColor: bg(),
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          cursor: props.disabled || props.loading ? "not-allowed" : "pointer",
        },
        props.style,
      )}
    >
      <If when={props.loading}>
        <Icon name="loading" size={14} color={textColor()} spin />
      </If>
      {renderNode(props.children, {
        fontSize: token().fontSize,
        color: textColor(),
      })}
    </Button>
  );
}

function ModalSkeleton(): JSX.Element {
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
    </View>
  );
}

function resolveModalWidth(width: ModalProps["width"], fallback = 520): number | `${number}%` {
  if (width === undefined) return fallback;
  if (typeof width === "number" || typeof width === "string") return parseSize(width, fallback) ?? fallback;
  if (typeof width === "object") {
    const order = ["xxl", "xl", "lg", "md", "sm", "xs"];
    for (const k of order) {
      if (width[k] !== undefined) return parseSize(width[k], fallback) ?? fallback;
    }
  }
  return fallback;
}

export function ModalComponent(props: ModalProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const sem = (): { classes: ModalSemanticClassNames; styles: ModalSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  });

  const mounted = signal(Boolean(props.open));
  const maskOpacity = createAnimatedValue(props.open ? 1 : 0);
  const dialogOpacity = createAnimatedValue(props.open ? 1 : 0);
  const dialogScale = createAnimatedValue(props.open ? 1 : 0.94);

  let animGen = 0;

  effect(() => {
    const isOpen = Boolean(props.open);
    const gen = ++animGen;
    if (isOpen) {
      if (!mounted()) {
        maskOpacity.set(0);
        dialogOpacity.set(0);
        dialogScale.set(0.94);
        mounted.set(true);
      }
      Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 1,
          duration: 200,
          easing: Easing.bezier(0.08, 0.82, 0.17, 1),
        }),
        Animated.timing(dialogOpacity, {
          toValue: 1,
          duration: 200,
          easing: Easing.bezier(0.08, 0.82, 0.17, 1),
        }),
        Animated.timing(dialogScale, {
          toValue: 1,
          duration: 220,
          easing: Easing.bezier(0.08, 0.82, 0.17, 1),
        }),
      ]).start(({ finished }) => {
        if (finished && gen === animGen) props.afterOpenChange?.(true);
      });
    } else if (mounted()) {
      Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 0,
          duration: 160,
          easing: Easing.bezier(0.78, 0.14, 0.15, 0.86),
        }),
        Animated.timing(dialogOpacity, {
          toValue: 0,
          duration: 160,
          easing: Easing.bezier(0.78, 0.14, 0.15, 0.86),
        }),
        Animated.timing(dialogScale, {
          toValue: 0.94,
          duration: 160,
          easing: Easing.bezier(0.78, 0.14, 0.15, 0.86),
        }),
      ]).start(({ finished }) => {
        if (finished && gen === animGen && !props.open) {
          mounted.set(false);
          props.afterOpenChange?.(false);
          props.afterClose?.();
          if (props.closable && typeof props.closable === "object") {
            props.closable.afterClose?.();
          }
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

  const isClosable = () => props.closable !== false && props.closeIcon !== false;
  const closableCfg = () => (props.closable && typeof props.closable === "object" ? props.closable : undefined);

  const handleClose = () => {
    closableCfg()?.onClose?.();
    props.onCancel?.();
  };

  const CancelBtn = () => (
    <ModalButton
      variant="default"
      danger={props.cancelButtonProps?.danger}
      disabled={props.cancelButtonProps?.disabled}
      loading={props.cancelButtonProps?.loading}
      class={props.cancelButtonProps?.class}
      style={props.cancelButtonProps?.style}
      onPress={() => props.onCancel?.()}
    >
      {props.cancelText ?? locale().Modal.cancelText}
    </ModalButton>
  );

  const OkBtn = () => (
    <ModalButton
      variant={props.okType ?? "primary"}
      danger={props.okButtonProps?.danger || props.okType === "danger"}
      disabled={props.okButtonProps?.disabled}
      loading={props.okButtonProps?.loading || props.confirmLoading}
      class={props.okButtonProps?.class}
      style={props.okButtonProps?.style}
      onPress={() => props.onOk?.()}
    >
      {props.okText ?? locale().Modal.okText}
    </ModalButton>
  );

  const renderFooter = (): JSX.Element => {
    if (props.footer === null || props.footer === false) return null;
    const defaultFooter = (
      <>
        <CancelBtn />
        <OkBtn />
      </>
    );
    if (typeof props.footer === "function") {
      return props.footer({ originNode: defaultFooter, extra: { OkBtn, CancelBtn } });
    }
    if (props.footer !== undefined) {
      return renderNode(props.footer, { fontSize: token().fontSize, color: token().colorText });
    }
    return defaultFooter;
  };

  const renderDialogContainer = () => {
    const content = (
      <View
        class={sem().classes.container}
        style={mergeStyles(
          {
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            paddingVertical: 20,
            paddingHorizontal: 24,
            boxShadow: token().boxShadowSecondary,
            borderWidth: token().isDark ? token().lineWidth : 0,
            borderColor: token().colorBorderSecondary,
            position: "relative",
            width: "100%",
          },
          sem().styles.container,
        )}
      >
        <If when={isClosable()}>
          <Button
            disabled={closableCfg()?.disabled}
            accessibilityLabel={closableCfg()?.["aria-label"] ?? locale().global.close}
            onPress={handleClose}
            hitSlop={6}
            class={sem().classes.close}
            hoverStyle={{ backgroundColor: token().colorBgTextHover }}
            style={mergeStyles(
              {
                position: "absolute",
                top: 12,
                right: 12,
                width: 32,
                height: 32,
                borderRadius: token().borderRadiusSM,
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 1,
              },
              sem().styles.close,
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
        </If>

        <If when={props.title !== undefined && props.title !== null && props.title !== false}>
          <View
            class={sem().classes.header}
            style={mergeStyles(
              {
                marginBottom: token().marginXS,
                paddingRight: isClosable() ? 32 : 0,
              },
              sem().styles.header,
            )}
          >
            {renderNode(
              props.title,
              mergeStyles(
                {
                  color: token().colorTextHeading,
                  fontSize: token().fontSizeLG,
                  lineHeight: Math.round(token().fontSizeLG * token().lineHeightLG),
                  fontWeight: "600",
                },
                sem().styles.title as StyleProp<TextStyle>,
              ),
              sem().classes.title,
            )}
          </View>
        </If>

        <View
          class={sem().classes.body}
          style={mergeStyles(
            {
              maxHeight: "70%",
            },
            props.bodyStyle,
            sem().styles.body,
          )}
        >
          <Scroll style={{ maxHeight: 560 }}>
            <If when={props.loading} else={renderNode(props.children, { fontSize: token().fontSize, color: token().colorText })}>
              <ModalSkeleton />
            </If>
          </Scroll>
        </View>

        <If when={props.footer !== null && props.footer !== false}>
          <View
            class={sem().classes.footer}
            style={mergeStyles(
              {
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: token().marginXS,
                marginTop: token().marginSM,
              },
              sem().styles.footer,
            )}
          >
            {renderFooter()}
          </View>
        </If>
      </View>
    );

    return props.modalRender ? props.modalRender(content) : content;
  };

  return (
    <If when={mounted()}>
      <Overlay
        style={{
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: props.zIndex ?? token().zIndexPopupBase,
        }}
        onCancel={() => {
          if (props.keyboard !== false) props.onCancel?.();
        }}
      >
        <View
          class={cx(props.rootClass, sem().classes.root)}
          style={mergeStyles(
            {
              flex: 1,
              width: "100%",
              height: "100%",
              position: "relative",
              pointerEvents: maskEnabled() ? "auto" : "box-none",
            },
            sem().styles.root,
          )}
        >
          <If when={maskEnabled()}>
            <View
              class={sem().classes.mask}
              onPress={() => {
                if (maskClosable()) props.onCancel?.();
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
            class={cx(props.wrapClassName, sem().classes.wrapper)}
            style={mergeStyles(
              {
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                alignItems: "center",
                justifyContent: props.centered ? "center" : "flex-start",
                paddingTop: props.centered ? 24 : 100,
                paddingBottom: 24,
                paddingHorizontal: 16,
                pointerEvents: "box-none",
              },
              sem().styles.wrapper,
            )}
          >
            <View
              class={props.class}
              style={mergeStyles(
                {
                  width: resolveModalWidth(props.width, 520),
                  maxWidth: "100%",
                  opacity: dialogOpacity,
                  transform: [{ scale: dialogScale }],
                  pointerEvents: "auto",
                },
                props.style,
              )}
            >
              {renderDialogContainer()}
            </View>
          </View>
        </View>
      </Overlay>
    </If>
  );
}

// ---------- Imperative Confirm / Info / Success / Error / Warning Store ----------

interface InternalConfirmItem {
  id: string;
  config: ModalFuncProps;
  open: boolean;
  confirmLoading: boolean;
}

interface ConfirmStore {
  items: Signal<InternalConfirmItem[]>;
  seed: number;
}

function createConfirmStore(): ConfirmStore {
  return {
    items: signal<InternalConfirmItem[]>([]),
    seed: 0,
  };
}

const globalConfirmStore = createConfirmStore();

function confirmIconMeta(
  type: ModalFuncProps["type"],
  token: ReturnType<ReturnType<typeof useToken>["token"]>,
): { name: IconName; color: string } {
  switch (type) {
    case "success":
      return { name: "check-circle-filled", color: token.colorSuccess };
    case "error":
      return { name: "close-circle-filled", color: token.colorError };
    case "info":
      return { name: "info-circle-filled", color: token.colorInfo };
    case "warning":
    case "warn":
    case "confirm":
    default:
      return { name: "exclamation-circle-filled", color: token.colorWarning };
  }
}

function ConfirmDialogItem(props: {
  item: () => InternalConfirmItem;
  onUpdate: (id: string, patch: Partial<InternalConfirmItem>) => void;
  onRemove: (id: string) => void;
}): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const cfg = () => props.item().config;
  const okCancel = () => (cfg().okCancel !== undefined ? cfg().okCancel : cfg().type === "confirm");
  const iconMeta = () => confirmIconMeta(cfg().type, token());

  const close = () => props.onUpdate(props.item().id, { open: false });

  const handleOk = () => {
    const res = cfg().onOk?.();
    if (res && typeof (res as PromiseLike<unknown>).then === "function") {
      props.onUpdate(props.item().id, { confirmLoading: true });
      Promise.resolve(res)
        .then(() => {
          props.onUpdate(props.item().id, { confirmLoading: false, open: false });
        })
        .catch(() => {
          props.onUpdate(props.item().id, { confirmLoading: false });
        });
    } else {
      close();
    }
  };

  const handleCancel = () => {
    if (props.item().confirmLoading) return;
    cfg().onCancel?.();
    close();
  };

  const defaultFooter = () => (
    <>
      <If when={okCancel()}>
        <ModalButton
          variant="default"
          danger={cfg().cancelButtonProps?.danger}
          disabled={cfg().cancelButtonProps?.disabled || props.item().confirmLoading}
          loading={cfg().cancelButtonProps?.loading}
          style={cfg().cancelButtonProps?.style}
          onPress={handleCancel}
        >
          {cfg().cancelText ?? locale().Modal.cancelText}
        </ModalButton>
      </If>
      <ModalButton
        variant={cfg().okType ?? "primary"}
        danger={cfg().okButtonProps?.danger || cfg().okType === "danger"}
        disabled={cfg().okButtonProps?.disabled}
        loading={cfg().okButtonProps?.loading || props.item().confirmLoading}
        style={cfg().okButtonProps?.style}
        onPress={handleOk}
      >
        {cfg().okText ?? (okCancel() ? locale().Modal.okText : locale().Modal.justOkText)}
      </ModalButton>
    </>
  );

  return (
    <ModalComponent
      open={props.item().open}
      width={cfg().width ?? 416}
      centered={cfg().centered}
      closable={cfg().closable ?? false}
      closeIcon={cfg().closeIcon}
      mask={cfg().mask}
      maskClosable={cfg().maskClosable ?? false}
      keyboard={cfg().keyboard}
      zIndex={cfg().zIndex ?? token().zIndexPopupBase + 10}
      class={cfg().class}
      rootClass={cfg().rootClass}
      wrapClassName={cfg().wrapClassName}
      style={cfg().style}
      bodyStyle={cfg().bodyStyle}
      maskStyle={cfg().maskStyle}
      classes={cfg().classes}
      styles={cfg().styles}
      onCancel={handleCancel}
      afterClose={() => {
        cfg().afterClose?.();
        props.onRemove(props.item().id);
      }}
      footer={cfg().footer !== undefined ? cfg().footer : defaultFooter()}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: token().marginSM }}>
        <If when={cfg().icon !== null}>
          <View style={{ flexShrink: 0, marginTop: 1 }}>
            {cfg().icon !== undefined ? (
              renderNode(cfg().icon, { fontSize: 22, color: iconMeta().color })
            ) : (
              <Icon name={iconMeta().name} size={22} color={iconMeta().color} />
            )}
          </View>
        </If>
        <View style={{ flex: 1, minWidth: 0, gap: token().marginXS }}>
          <If when={cfg().title !== undefined && cfg().title !== null && cfg().title !== false}>
            {renderNode(cfg().title, {
              color: token().colorTextHeading,
              fontSize: token().fontSizeLG,
              lineHeight: Math.round(token().fontSizeLG * token().lineHeightLG),
              fontWeight: "600",
            })}
          </If>
          <If when={cfg().content !== undefined && cfg().content !== null && cfg().content !== false}>
            {renderNode(cfg().content, {
              color: token().colorText,
              fontSize: token().fontSize,
              lineHeight: Math.round(token().fontSize * token().lineHeight),
            })}
          </If>
        </View>
      </View>
    </ModalComponent>
  );
}

function ScopedConfirmContainer(props: { store: ConfirmStore }): JSX.Element {
  const updateItem = (id: string, patch: Partial<InternalConfirmItem>) => {
    props.store.items.update((list) =>
      list.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    );
  };
  const removeItem = (id: string) => {
    props.store.items.update((list) => list.filter((it) => it.id !== id));
  };

  return (
    <Each of={props.store.items()} key={(it) => it.id}>
      {(item) => (
        <ConfirmDialogItem
          item={item}
          onUpdate={updateItem}
          onRemove={removeItem}
        />
      )}
    </Each>
  );
}

function createConfirmController(store: ConfirmStore): ModalHookAPI & { destroyAll: () => void } {
  const show = (type: NonNullable<ModalFuncProps["type"]>, config: ModalFuncProps): ModalFuncHandle => {
    const id = `nui-modal-confirm-${++store.seed}`;
    const entry: InternalConfirmItem = {
      id,
      config: { ...config, type },
      open: config.open !== undefined ? config.open : true,
      confirmLoading: false,
    };
    store.items.update((list) => [...list, entry]);

    return {
      destroy() {
        store.items.update((list) =>
          list.map((it) => (it.id === id ? { ...it, open: false } : it)),
        );
      },
      update(next) {
        store.items.update((list) =>
          list.map((it) => {
            if (it.id !== id) return it;
            const resolved = typeof next === "function" ? next(it.config) : { ...it.config, ...next };
            return {
              ...it,
              config: resolved,
              open: resolved.open !== undefined ? resolved.open : it.open,
            };
          }),
        );
      },
    };
  };

  return {
    info: (c) => show("info", c),
    success: (c) => show("success", c),
    error: (c) => show("error", c),
    warning: (c) => show("warning", c),
    warn: (c) => show("warning", c),
    confirm: (c) => show("confirm", c),
    destroyAll() {
      store.items.update((list) => list.map((it) => ({ ...it, open: false })));
    },
  };
}

/** Standalone confirm modal portal container rendered automatically by `<App>` */
export function ModalConfirmContainer(): JSX.Element {
  return <ScopedConfirmContainer store={globalConfirmStore} />;
}

export function useModal(): readonly [ModalHookAPI, () => JSX.Element] {
  const store = createConfirmStore();
  const api = createConfirmController(store);
  const contextHolder = () => <ScopedConfirmContainer store={store} />;
  return [
    {
      info: api.info,
      success: api.success,
      error: api.error,
      warning: api.warning,
      warn: api.warn,
      confirm: api.confirm,
    },
    contextHolder,
  ] as const;
}

const globalConfirmApi = createConfirmController(globalConfirmStore);

export const Modal = Object.assign(ModalComponent, {
  info: globalConfirmApi.info,
  success: globalConfirmApi.success,
  error: globalConfirmApi.error,
  warning: globalConfirmApi.warning,
  warn: globalConfirmApi.warn,
  confirm: globalConfirmApi.confirm,
  destroyAll: globalConfirmApi.destroyAll,
  useModal,
  config(_opts: { rootPrefixCls?: string }) {
    /* reserved for parity with antdv-next */
  },
});

// Register global renderer/API on App overlay hooks so `<App>` mounts inside current theme.
appOverlayHooks.modalRenderer.set(() => <ModalConfirmContainer />);
appOverlayHooks.modalApi = {
  info: Modal.info,
  success: Modal.success,
  error: Modal.error,
  warning: Modal.warning,
  warn: Modal.warn,
  confirm: Modal.confirm,
  destroyAll: Modal.destroyAll,
};

export default Modal;
