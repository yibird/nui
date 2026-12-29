import { Animated, batch, cleanup, computed, createAnimatedValue, effect, Overlay, Scroll, signal, View } from "nsh";
import type { JSX, Signal, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { EASE_IN_OUT_CIRC, EASE_OUT_CIRC } from "../_constant/motion";
import { isFunc, isNumber, isObject, isPromiseLike, isString } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { appOverlayHooks } from "../app";
import { useConfig, useLocale } from "../config-provider";
import { CheckCircleFilled, CloseCircleFilled, Close, ExclamationCircleFilled, InfoCircleFilled, Loading } from "../_icons";
import type { ModalButtonType, ModalSemanticClassNames, ModalSemanticStyles, ModalProps, ModalFuncProps, ModalFuncHandle, ModalHookAPI } from "./types";

export type { ModalButtonType, ModalActionButtonProps, ModalSemanticClassNames, ModalSemanticStyles, ModalClassNamesType, ModalStylesType, ModalClosableType, ModalMaskType, ModalFooterExtra, ModalFooterType, ModalProps, ModalFuncProps, ModalFuncHandle, ModalHookAPI } from "./types";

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

  const isDanger = () => Boolean(props.danger);
  const v = () => props.variant;

  const bg = () => {
    const t = token();
    if (props.disabled) return v() === "link" || v() === "text" ? "transparent" : t.colorBgContainerDisabled;
    if (v() === "primary") return isDanger() ? t.colorError : t.colorPrimary;
    if (v() === "link" || v() === "text") return "transparent";
    return t.colorBgContainer;
  };

  const hoverBg = () => {
    const t = token();
    if (v() === "primary") return isDanger() ? t.colorErrorHover : t.colorPrimaryHover;
    if (v() === "text") return isDanger() ? t.colorErrorBg : t.colorBgTextHover;
    if (v() === "link") return "transparent";
    return t.colorBgContainer;
  };

  const borderColor = () => {
    const t = token();
    if (props.disabled) return v() === "link" || v() === "text" ? "transparent" : t.colorBorderDisabled;
    if (v() === "link" || v() === "text") return "transparent";
    if (isDanger()) return t.colorError;
    if (v() === "primary") return t.colorPrimary;
    return t.colorBorder;
  };

  const textColor = () => {
    const t = token();
    if (props.disabled) return t.colorTextDisabled;
    if (v() === "primary") return t.colorWhite;
    if (isDanger()) return t.colorError;
    if (v() === "link") return t.colorLink;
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
        borderColor: v() === "default" || v() === "dashed" ? (isDanger() ? token().colorErrorBorderHover : token().colorPrimaryHover) : borderColor(),
      }}
      activeStyle={{ opacity: 0.85 }}
      disabledStyle={{ cursor: "not-allowed" }}
      style={mergeStyles(
        {
          height: token().controlHeight,
          paddingHorizontal: token().paddingSM + 3,
          borderRadius: token().borderRadius,
          borderWidth: v() === "link" || v() === "text" ? 0 : token().lineWidth,
          borderStyle: v() === "dashed" ? "dashed" : "solid",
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
        <Loading size={14} color={textColor()} spin />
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
  if (isNumber(width) || isString(width)) return parseSize(width, fallback) ?? fallback;
  if (isObject(width)) {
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
  const sem = computed((): { classes: ModalSemanticClassNames; styles: ModalSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: isFunc(props.styles) ? props.styles({ props }) : (props.styles ?? {}),
  }));

  const mounted = signal(Boolean(props.open));
  const maskOpacity = createAnimatedValue(props.open ? 1 : 0);
  const dialogOpacity = createAnimatedValue(props.open ? 1 : 0);
  const dialogScale = createAnimatedValue(props.open ? 1 : 0.2);

  let animGen = 0;
  let activeAnim: { stop: () => void } | null = null;

  cleanup(() => {
    animGen += 1;
    activeAnim?.stop();
    activeAnim = null;
  });

  effect(() => {
    const isOpen = Boolean(props.open);
    const gen = ++animGen;
    activeAnim?.stop();
    const useMotion = token().motion !== false;
    if (isOpen) {
      if (!useMotion) {
        batch(() => {
          maskOpacity.set(1);
          dialogOpacity.set(1);
          dialogScale.set(1);
          if (!mounted()) mounted.set(true);
        });
        activeAnim = null;
        props.afterOpenChange?.(true);
        return;
      }
      if (!mounted()) {
        batch(() => {
          maskOpacity.set(0);
          dialogOpacity.set(0);
          dialogScale.set(0.2);
          mounted.set(true);
        });
      }
      const anim = Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 1,
          duration: 200,
          easing: "linear",
        }),
        Animated.timing(dialogOpacity, {
          toValue: 1,
          duration: 300,
          easing: EASE_OUT_CIRC,
        }),
        Animated.timing(dialogScale, {
          toValue: 1,
          duration: 300,
          easing: EASE_OUT_CIRC,
        }),
      ]);
      activeAnim = anim;
      anim.start(({ finished }) => {
        if (finished && gen === animGen) {
          activeAnim = null;
          props.afterOpenChange?.(true);
        }
      });
    } else if (mounted()) {
      if (!useMotion) {
        batch(() => {
          maskOpacity.set(0);
          dialogOpacity.set(0);
          dialogScale.set(0.2);
          mounted.set(false);
        });
        activeAnim = null;
        props.afterOpenChange?.(false);
        props.afterClose?.();
        if (props.closable && typeof props.closable === "object") {
          props.closable.afterClose?.();
        }
        return;
      }
      const anim = Animated.parallel([
        Animated.timing(maskOpacity, {
          toValue: 0,
          duration: 200,
          easing: "linear",
        }),
        Animated.timing(dialogOpacity, {
          toValue: 0,
          duration: 200,
          easing: EASE_IN_OUT_CIRC,
        }),
        Animated.timing(dialogScale, {
          toValue: 0.2,
          duration: 200,
          easing: EASE_IN_OUT_CIRC,
        }),
      ]);
      activeAnim = anim;
      anim.start(({ finished }) => {
        if (finished && gen === animGen && !props.open) {
          activeAnim = null;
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
    if (isObject(props.mask)) return props.mask.enabled !== false;
    return true;
  };

  const maskClosable = () => {
    if (isObject(props.mask) && props.mask.closable !== undefined) {
      return props.mask.closable;
    }
    return props.maskClosable !== false;
  };

  const cfg = useConfig();
  const resolvedClosable = () =>
    props.closable !== undefined && props.closable !== null
      ? props.closable
      : (cfg.components().modal as { closable?: typeof props.closable } | undefined)?.closable;
  const isClosable = () => resolvedClosable() !== false && props.closeIcon !== false;
  const closableCfg = () => {
    const c = resolvedClosable();
    return isObject(c) ? c : undefined;
  };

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
    if (isFunc(props.footer)) {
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
        role="dialog"
        class={sem().classes.container}
        style={mergeStyles(
          {
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            paddingVertical: 20,
            paddingHorizontal: 24,
            boxShadow: token().boxShadow,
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
                transitionProperty: "background-color, color",
                transitionDuration: 200,
              },
              sem().styles.close,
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
          pointerEvents: props.open ? undefined : "none",
        }}
        onCancel={() => {
          if (props.open && props.keyboard !== false) props.onCancel?.();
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
              pointerEvents: !props.open ? "none" : maskEnabled() ? "auto" : "box-none",
            },
            sem().styles.root,
          )}
        >
          <If when={maskEnabled()}>
            <View
              class={sem().classes.mask}
              onPress={() => {
                if (props.open && maskClosable()) props.onCancel?.();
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
                  pointerEvents: props.open ? "auto" : "none",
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
): { name: "check-circle-filled" | "close-circle-filled" | "info-circle-filled" | "exclamation-circle-filled"; color: string } {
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
    if (isPromiseLike(res)) {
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
          class={cfg().cancelButtonProps?.class}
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
        class={cfg().okButtonProps?.class}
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
      onOk={handleOk}
      okText={cfg().okText ?? (okCancel() ? locale().Modal.okText : locale().Modal.justOkText)}
      cancelText={cfg().cancelText ?? locale().Modal.cancelText}
      okType={cfg().okType ?? "primary"}
      okButtonProps={cfg().okButtonProps}
      cancelButtonProps={{
        ...cfg().cancelButtonProps,
        disabled: cfg().cancelButtonProps?.disabled || props.item().confirmLoading,
      }}
      confirmLoading={props.item().confirmLoading}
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
              (() => {
                const m = iconMeta();
                switch (m.name) {
                  case "check-circle-filled": return <CheckCircleFilled size={22} color={m.color} />;
                  case "close-circle-filled": return <CloseCircleFilled size={22} color={m.color} />;
                  case "info-circle-filled": return <InfoCircleFilled size={22} color={m.color} />;
                  default: return <ExclamationCircleFilled size={22} color={m.color} />;
                }
              })()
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
            const resolved = isFunc(next) ? next(it.config) : { ...it.config, ...next };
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
