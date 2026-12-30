import { cleanup, computed, context, View } from "nsh";
import type { JSX, TextStyle } from "nsh";
import { useFloating } from "../_hooks";
import { PopupOverlay, resolveFloatingSurfaceColors, TriggerActionContext } from "../_internal";
import { renderTintedNode } from "../_icons";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import type { TooltipProps } from "./types";

export type { TooltipPlacement, TooltipTrigger, TooltipSemanticName, TooltipSemanticClassNames, TooltipSemanticStyles, TooltipProps, TooltipRef } from "./types";

interface UniqueContextValue {
  registerActive: (id: symbol, close: () => void) => void;
  clearActive: (id: symbol) => void;
}

const UniqueTooltipContext = context<UniqueContextValue | null>(null);

export function UniqueProvider(props: { children?: JSX.Element }): JSX.Element {
  let activeId: symbol | null = null;
  let activeClose: (() => void) | null = null;

  const value: UniqueContextValue = {
    registerActive(id, close) {
      if (activeId && activeId !== id) {
        activeClose?.();
      }
      activeId = id;
      activeClose = close;
    },
    clearActive(id) {
      if (activeId === id) {
        activeId = null;
        activeClose = null;
      }
    },
  };

  return <UniqueTooltipContext.Provider value={value}>{props.children}</UniqueTooltipContext.Provider>;
}

function TooltipComponent(props: TooltipProps): JSX.Element {
  const { token } = useToken();
  const uniqueCtx = UniqueTooltipContext();
  const instanceId = Symbol("nui-tooltip");

  const contentNode = () => props.title ?? props.overlay;
  const hasContent = () => {
    const c = contentNode();
    return c !== undefined && c !== null && c !== false && c !== "";
  };

  const floating = useFloating({
    open: () => props.open,
    defaultOpen: () => props.defaultOpen,
    placement: () => props.placement ?? "top",
    trigger: () => props.trigger ?? "hover",
    disabled: () => Boolean(props.disabled),
    canOpen: hasContent,
    mouseEnterDelay: () => props.mouseEnterDelay,
    mouseLeaveDelay: () => props.mouseLeaveDelay,
    onOpenChange: (next) => props.onOpenChange?.(next),
    onBeforeOpen: () => {
      if (props.unique !== false && uniqueCtx) {
        uniqueCtx.registerActive(instanceId, () => floating.setOpen(false, "api"));
      }
    },
    onAfterClose: () => {
      uniqueCtx?.clearActive(instanceId);
    },
  });

  cleanup(() => {
    uniqueCtx?.clearActive(instanceId);
  });

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const surface = () =>
    resolveFloatingSurfaceColors(
      props.color,
      String(token().colorBgSpotlight ?? "rgba(0,0,0,0.85)"),
      token() as unknown as Record<string, unknown>,
    );
  const showArrow = () => props.arrow !== false;

  const textStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: surface().fg,
  });

  return (
    <View
      ref={floating.setAnchorRef}
      role="none"
      class={cx(props.rootClass, floating.open() ? props.openClass : undefined)}
      {...floating.referenceHandlers}
      style={mergeStyles({ width: "fit-content" }, props.style)}
    >
      <TriggerActionContext.Provider value={{ onTriggerPress: floating.forwardTriggerPress }}>
        {props.children}
      </TriggerActionContext.Provider>

      <PopupOverlay
        open={Boolean(floating.open() && hasContent() && !props.disabled)}
        anchor={floating.anchor()}
        placement={props.placement ?? "top"}
        motion="zoom"
        duration={100}
        easing="outCirc"
        arrow={showArrow()}
        arrowColor={surface().bg}
        arrowPointAtCenter={typeof props.arrow === "object" && Boolean(props.arrow.pointAtCenter)}
        arrowClass={semantic().classes.arrow}
        arrowStyle={semantic().styles.arrow}
        offset={showArrow() ? 9 : 5}
        zIndex={props.zIndex ?? token().zIndexPopupBase + 70}
        destroyOnHidden={props.destroyOnHidden}
        onEntered={() => props.afterOpenChange?.(true)}
        onExited={() => props.afterOpenChange?.(false)}
        {...floating.floatingHandlers}
      >
        <View
          class={cx(props.class, semantic().classes.root, semantic().classes.container)}
          style={mergeStyles(
            {
              minWidth: (props.placement ?? "top").endsWith("Left") || (props.placement ?? "top").endsWith("Right") ? 34 : 28,
              minHeight: token().controlHeight,
              maxWidth: 250,
              justifyContent: "center",
              paddingHorizontal: 8,
              paddingVertical: 6,
              borderRadius: token().borderRadius,
              backgroundColor: surface().bg,
              boxShadow: token().boxShadowSecondary,
            },
            semantic().styles.root,
            semantic().styles.container,
          )}
        >
          {renderTintedNode(contentNode(), () => surface().fg, textStyle())}
        </View>
      </PopupOverlay>
    </View>
  );
}

export const Tooltip = Object.assign(TooltipComponent, {
  UniqueProvider,
});

export default Tooltip;
