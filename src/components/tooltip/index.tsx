import { cleanup, context, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { ANTD_PRESET_COLOR_HEX, type AntdPresetColorKey } from "../_utils/color";
import { useMergedState } from "../_hooks";
import { PopupOverlay, TriggerActionContext, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { parseColorToRgb, useToken } from "../../theme";

export type TooltipPlacement = AntdPlacement;
export type TooltipTrigger = "hover" | "click" | "focus" | "contextMenu";
export type TooltipSemanticName = "root" | "container" | "arrow";
export type TooltipSemanticClassNames = Partial<Record<TooltipSemanticName, string>>;
export type TooltipSemanticStyles = Partial<Record<TooltipSemanticName, StyleProp<ViewStyle>>>;

export interface TooltipProps {
  title?: JSX.Element;
  overlay?: JSX.Element;
  placement?: TooltipPlacement;
  trigger?: TooltipTrigger | TooltipTrigger[];
  open?: boolean;
  defaultOpen?: boolean;
  arrow?: boolean | { pointAtCenter?: boolean };
  color?: AntdPresetColorKey | (string & {});
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  disabled?: boolean;
  zIndex?: number;
  unique?: boolean;
  destroyOnHidden?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  openClass?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TooltipProps, TooltipSemanticName>;
  styles?: SemanticStylesType<TooltipProps, TooltipSemanticName>;
  children?: JSX.Element;
}

export interface TooltipRef {
  forceAlign?: () => void;
  nativeElement?: unknown;
}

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

function resolveTooltipBg(color: string | undefined, token: Record<string, unknown>): string {
  if (!color) return String(token.colorBgSpotlight ?? "rgba(0,0,0,0.85)");
  if (color in ANTD_PRESET_COLOR_HEX) {
    return String(token[`${color}6`] ?? ANTD_PRESET_COLOR_HEX[color as AntdPresetColorKey]);
  }
  return color;
}

function resolveTooltipText(bg: string): string {
  const rgb = parseColorToRgb(bg);
  if (rgb.a < 0.25) return "rgba(0,0,0,0.88)";
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum > 0.65 ? "rgba(0,0,0,0.88)" : "#ffffff";
}

function hasTrigger(trigger: TooltipTrigger | TooltipTrigger[] | undefined, target: TooltipTrigger): boolean {
  const t = trigger ?? "hover";
  return Array.isArray(t) ? t.includes(target) : t === target;
}

function TooltipComponent(props: TooltipProps): JSX.Element {
  const { token } = useToken();
  const uniqueCtx = UniqueTooltipContext();
  const instanceId = Symbol("nui-tooltip");
  const anchorRef = signal<ViewRef | null>(null);
  let enterTimer: number | undefined;
  let leaveTimer: number | undefined;

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => {
      props.onOpenChange?.(next);
      props.afterOpenChange?.(next);
    },
  });

  const clearTimers = () => {
    if (enterTimer !== undefined) {
      clearTimeout(enterTimer);
      enterTimer = undefined;
    }
    if (leaveTimer !== undefined) {
      clearTimeout(leaveTimer);
      leaveTimer = undefined;
    }
  };

  cleanup(() => {
    clearTimers();
    uniqueCtx?.clearActive(instanceId);
  });

  const contentNode = () => props.title ?? props.overlay;
  const hasContent = () => {
    const c = contentNode();
    return c !== undefined && c !== null && c !== false && c !== "";
  };

  const applyOpen = (next: boolean) => {
    if (props.disabled && next) return;
    if (next && !hasContent()) return;
    if (next && props.unique !== false && uniqueCtx) {
      uniqueCtx.registerActive(instanceId, () => setOpen(false));
    } else if (!next && uniqueCtx) {
      uniqueCtx.clearActive(instanceId);
    }
    setOpen(next);
  };

  const scheduleEnter = () => {
    if (props.disabled || !hasContent()) return;
    clearTimers();
    const delayMs = Math.max(0, (props.mouseEnterDelay ?? 0.1) * 1000);
    if (delayMs === 0) applyOpen(true);
    else enterTimer = setTimeout(() => applyOpen(true), delayMs);
  };

  const scheduleLeave = () => {
    clearTimers();
    const delayMs = Math.max(0, (props.mouseLeaveDelay ?? 0.1) * 1000);
    if (delayMs === 0) applyOpen(false);
    else leaveTimer = setTimeout(() => applyOpen(false), delayMs);
  };

  const semantic = () => resolveSemantic(props, props.classes, props.styles);
  const parentTrigger = TriggerActionContext();
  let firedThisTurn = false;
  const fireClickTrigger = () => {
    if (firedThisTurn) return;
    firedThisTurn = true;
    queueMicrotask(() => {
      firedThisTurn = false;
    });
    applyOpen(!open());
  };
  const bgColor = () => resolveTooltipBg(props.color, token() as unknown as Record<string, unknown>);
  const fgColor = () => resolveTooltipText(bgColor());
  const showArrow = () => props.arrow !== false;

  const textStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: fgColor(),
  });

  return (
    <View
      ref={(el) => anchorRef.set(el)}
      class={cx(props.rootClass, open() ? props.openClass : undefined)}
      onMouseEnter={hasTrigger(props.trigger, "hover") ? scheduleEnter : undefined}
      onMouseLeave={hasTrigger(props.trigger, "hover") ? scheduleLeave : undefined}
      onPress={hasTrigger(props.trigger, "click") ? fireClickTrigger : undefined}
      onFocusIn={hasTrigger(props.trigger, "focus") ? () => applyOpen(true) : undefined}
      onFocusOut={hasTrigger(props.trigger, "focus") ? () => applyOpen(false) : undefined}
      onContextMenu={hasTrigger(props.trigger, "contextMenu") ? () => applyOpen(!open()) : undefined}
      style={mergeStyles({ width: "fit-content" }, props.style)}
    >
      <TriggerActionContext.Provider
        value={{
          onTriggerPress: () => {
            if (hasTrigger(props.trigger, "click")) fireClickTrigger();
            parentTrigger.onTriggerPress?.();
          },
        }}
      >
        {props.children}
      </TriggerActionContext.Provider>

      <PopupOverlay
        open={Boolean(open() && hasContent() && !props.disabled)}
        anchor={anchorRef()}
        placement={props.placement ?? "top"}
        arrow={showArrow()}
        arrowColor={bgColor()}
        offset={showArrow() ? 9 : 5}
        zIndex={props.zIndex ?? 1070}
        onMouseEnter={hasTrigger(props.trigger, "hover") ? clearTimers : undefined}
        onMouseLeave={hasTrigger(props.trigger, "hover") ? scheduleLeave : undefined}
        onPressOutside={() => {
          if (hasTrigger(props.trigger, "click") || hasTrigger(props.trigger, "contextMenu")) {
            applyOpen(false);
          }
        }}
        onCancel={() => applyOpen(false)}
      >
        <View
          class={cx(props.class, semantic().classes.root, semantic().classes.container)}
          style={mergeStyles(
            {
              maxWidth: 250,
              paddingHorizontal: 8,
              paddingVertical: 6,
              borderRadius: token().borderRadius,
              backgroundColor: bgColor(),
              boxShadow: token().boxShadowSecondary,
            },
            semantic().styles.root,
            semantic().styles.container,
          )}
        >
          {renderNode(contentNode(), textStyle())}
        </View>
      </PopupOverlay>
    </View>
  );
}

export const Tooltip = Object.assign(TooltipComponent, {
  UniqueProvider,
});

export default Tooltip;
