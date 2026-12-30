import { computed, View } from "nsh";
import type { JSX, TextStyle } from "nsh";
import { useFloating } from "../_hooks";
import { PopupOverlay, resolveFloatingSurfaceColors, TriggerActionContext } from "../_internal";
import { renderTintedNode } from "../_icons";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import type { PopoverProps } from "./types";

export type { PopoverSemanticName, PopoverSemanticClassNames, PopoverSemanticStyles, PopoverTrigger, PopoverProps, PopoverRef } from "./types";

export function Popover(props: PopoverProps): JSX.Element {
  const { token } = useToken();

  const hasTitle = () =>
    props.title !== undefined && props.title !== null && props.title !== false && props.title !== "";
  const hasContent = () =>
    props.content !== undefined && props.content !== null && props.content !== false && props.content !== "";
  const hasBody = () => hasTitle() || hasContent();

  const floating = useFloating({
    open: () => props.open,
    defaultOpen: () => props.defaultOpen,
    placement: () => props.placement ?? "top",
    trigger: () => props.trigger ?? "hover",
    disabled: () => Boolean(props.disabled),
    canOpen: hasBody,
    mouseEnterDelay: () => props.mouseEnterDelay,
    mouseLeaveDelay: () => props.mouseLeaveDelay,
    onOpenChange: (next) => props.onOpenChange?.(next),
  });

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const surface = () =>
    resolveFloatingSurfaceColors(
      props.color,
      token().colorBgElevated,
      token() as unknown as Record<string, unknown>,
      token().colorText,
    );
  const showArrow = () => props.arrow !== false;

  const titleStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    fontWeight: "600",
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: props.color ? surface().fg : token().colorTextHeading,
  });

  const contentStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: props.color ? surface().fg : token().colorText,
  });

  return (
    <View
      ref={floating.setAnchorRef}
      class={cx(props.rootClass)}
      {...floating.referenceHandlers}
      style={mergeStyles({ width: "fit-content" }, props.style)}
    >
      <TriggerActionContext.Provider value={{ onTriggerPress: floating.forwardTriggerPress }}>
        {props.children}
      </TriggerActionContext.Provider>

      <PopupOverlay
        open={Boolean(floating.open() && hasBody() && !props.disabled)}
        anchor={floating.anchor()}
        placement={props.placement ?? "top"}
        motion="zoom"
        duration={200}
        easing="outCirc"
        arrow={showArrow()}
        arrowColor={surface().bg}
        arrowPointAtCenter={typeof props.arrow === "object" && Boolean(props.arrow.pointAtCenter)}
        arrowClass={semantic().classes.arrow}
        arrowStyle={semantic().styles.arrow}
        offset={showArrow() ? 10 : 6}
        zIndex={props.zIndex ?? token().zIndexPopupBase + 30}
        destroyOnHidden={props.destroyOnHidden}
        onEntered={() => props.afterOpenChange?.(true)}
        onExited={() => props.afterOpenChange?.(false)}
        {...floating.floatingHandlers}
      >
        <View
          class={cx(props.class, semantic().classes.root, semantic().classes.container)}
          style={mergeStyles(
            {
              padding: 12,
              borderRadius: token().borderRadiusLG,
              backgroundColor: surface().bg,
              boxShadow: token().boxShadowSecondary,
            },
            semantic().styles.root,
            semantic().styles.container,
          )}
        >
          <If when={hasTitle()}>
            <View
              class={semantic().classes.title}
              style={mergeStyles(
                { minWidth: 177, marginBottom: hasContent() ? 8 : 0 },
                semantic().styles.title,
              )}
            >
              {renderTintedNode(
                props.title,
                () => (props.color ? surface().fg : token().colorTextHeading),
                titleStyle(),
              )}
            </View>
          </If>
          <If when={hasContent()}>
            <View class={semantic().classes.content} style={semantic().styles.content}>
              {renderTintedNode(
                props.content,
                () => (props.color ? surface().fg : token().colorText),
                contentStyle(),
              )}
            </View>
          </If>
        </View>
      </PopupOverlay>
    </View>
  );
}

export default Popover;
