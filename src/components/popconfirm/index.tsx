import { cleanup, computed, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle } from "nsh";
import { useFloating } from "../_hooks";
import { PopupOverlay, TriggerActionContext } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { Button as NuiButton } from "../button";
import { useLocale } from "../config-provider";
import { ExclamationCircleFilled, IconColorContext } from "../_icons";
import type { PopconfirmButtonType, PopconfirmTrigger, PopconfirmSemanticClassNames, PopconfirmSemanticStyles, PopconfirmProps } from "./types";

export type { PopconfirmButtonType, PopconfirmTrigger, PopconfirmActionButtonProps, PopconfirmSemanticClassNames, PopconfirmSemanticStyles, PopconfirmClassNamesType, PopconfirmStylesType, PopconfirmProps } from "./types";

function mapPopconfirmButtonType(variant: PopconfirmButtonType): "primary" | "default" | "dashed" | "link" | "text" {
  if (variant === "danger") return "primary";
  return variant;
}

export function Popconfirm(props: PopconfirmProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const sem = computed((): { classes: PopconfirmSemanticClassNames; styles: PopconfirmSemanticStyles } => ({
    classes: resolveSemantic(props, props.classes).classes,
    styles: typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  }));

  const confirmLoading = signal(false);
  let disposed = false;
  cleanup(() => {
    disposed = true;
  });

  const floating = useFloating({
    open: () => props.open,
    defaultOpen: () => props.defaultOpen,
    placement: () => props.placement ?? "top",
    trigger: () => (props.trigger ?? "click") as PopconfirmTrigger | PopconfirmTrigger[],
    disabled: () => Boolean(props.disabled),
    preventDismiss: () => confirmLoading(),
    mouseEnterDelay: () => props.mouseEnterDelay,
    mouseLeaveDelay: () => props.mouseLeaveDelay,
    onOpenChange: (next) => props.onOpenChange?.(next),
  });

  const handleCancel = () => {
    if (confirmLoading()) return;
    props.onCancel?.();
    floating.setOpen(false, "api");
  };

  const handleConfirm = () => {
    if (confirmLoading()) return;
    const res = props.onConfirm?.();
    if (res && typeof (res as PromiseLike<unknown>).then === "function") {
      confirmLoading.set(true);
      Promise.resolve(res)
        .then(() => {
          if (disposed) return;
          confirmLoading.set(false);
          floating.setOpen(false, "api");
        })
        .catch(() => {
          if (disposed) return;
          confirmLoading.set(false);
        });
    } else {
      floating.setOpen(false, "api");
    }
  };

  const okType = (): "primary" | "default" | "dashed" | "link" | "text" =>
    mapPopconfirmButtonType(props.okType ?? "primary");
  const okDanger = () => Boolean(props.okButtonProps?.danger || props.okType === "danger");

  const hasDescription = () =>
    props.description !== undefined && props.description !== null && props.description !== false && props.description !== "";

  return (
    <>
      <View
        ref={floating.setAnchorRef}
        {...floating.referenceHandlers}
        style={{ width: "fit-content" }}
      >
        <TriggerActionContext.Provider value={{ onTriggerPress: floating.forwardTriggerPress }}>
          {props.children}
        </TriggerActionContext.Provider>
      </View>

      <PopupOverlay
        open={floating.open() && !props.disabled}
        anchor={floating.anchor()}
        placement={props.placement ?? "top"}
        motion="zoom"
        duration={100}
        easing="outCirc"
        arrow={Boolean(props.arrow !== false)}
        arrowColor={token().colorBgElevated}
        arrowPointAtCenter={typeof props.arrow === "object" ? props.arrow.pointAtCenter : undefined}
        offset={props.arrow !== false ? 10 : 6}
        zIndex={props.zIndex ?? token().zIndexPopupBase + 60}
        destroyOnHidden={props.destroyOnHidden}
        onPressOutside={floating.floatingHandlers.onPressOutside}
        onCancel={floating.floatingHandlers.onCancel}
        onMouseEnter={floating.floatingHandlers.onMouseEnter}
        onMouseLeave={floating.floatingHandlers.onMouseLeave}
      >
        <View
          onPress={() => props.onPopupClick?.()}
          class={cx(props.class, props.rootClass, sem().classes.root, sem().classes.container)}
          style={mergeStyles(
            {
              backgroundColor: token().colorBgElevated,
              borderRadius: token().borderRadiusLG,
              padding: 12,
              minWidth: 180,
              maxWidth: 320,
              boxShadow: token().boxShadowSecondary,
            },
            sem().styles.root,
            sem().styles.container,
            props.style,
          )}
        >
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: token().marginXS, marginBottom: token().marginXS }}>
            <If when={props.icon !== null && props.icon !== false}>
              <View
                class={sem().classes.icon}
                style={mergeStyles(
                  {
                    height: Math.round(token().fontSize * token().lineHeight),
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  },
                  sem().styles.icon,
                )}
              >
                <IconColorContext.Provider value={() => token().colorWarning}>
                  {props.icon !== undefined ? (
                    renderNode(props.icon, { fontSize: token().fontSize, color: token().colorWarning })
                  ) : (
                    <ExclamationCircleFilled size={token().fontSize} color={token().colorWarning} />
                  )}
                </IconColorContext.Provider>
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
            }}
          >
            <If when={props.showCancel !== false}>
              <NuiButton
                size="small"
                type="default"
                danger={props.cancelButtonProps?.danger}
                disabled={props.cancelButtonProps?.disabled || confirmLoading()}
                loading={props.cancelButtonProps?.loading}
                class={props.cancelButtonProps?.class}
                style={props.cancelButtonProps?.style}
                onPress={handleCancel}
              >
                {props.cancelText !== undefined && props.cancelText !== "" ? props.cancelText : locale().Popconfirm.cancelText}
              </NuiButton>
            </If>

            <NuiButton
              size="small"
              type={okType()}
              danger={okDanger()}
              disabled={props.okButtonProps?.disabled}
              loading={props.okButtonProps?.loading || confirmLoading()}
              class={props.okButtonProps?.class}
              style={props.okButtonProps?.style}
              onPress={handleConfirm}
            >
              {props.okText !== undefined && props.okText !== "" ? props.okText : locale().Popconfirm.okText}
            </NuiButton>
          </View>
        </View>
      </PopupOverlay>
    </>
  );
}

export default Popconfirm;
