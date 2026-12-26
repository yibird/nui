import { cleanup, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { ANTD_PRESET_COLOR_HEX, type AntdPresetColorKey } from "../_utils/color";
import { useMergedState } from "../_hooks";
import { PopupOverlay, TriggerActionContext, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { parseColorToRgb, useToken } from "../../theme";

export type PopoverSemanticName = "root" | "container" | "arrow" | "title" | "content";
export type PopoverSemanticClassNames = Partial<Record<PopoverSemanticName, string>>;
export type PopoverSemanticStyles = Partial<Record<PopoverSemanticName, StyleProp<ViewStyle>>>;
export type PopoverTrigger = "hover" | "click" | "focus" | "contextMenu";

export interface PopoverProps {
  title?: JSX.Element;
  content?: JSX.Element;
  placement?: AntdPlacement;
  trigger?: PopoverTrigger | PopoverTrigger[];
  open?: boolean;
  defaultOpen?: boolean;
  arrow?: boolean | { pointAtCenter?: boolean };
  color?: AntdPresetColorKey | (string & {});
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  disabled?: boolean;
  zIndex?: number;
  destroyOnHidden?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<PopoverProps, PopoverSemanticName>;
  styles?: SemanticStylesType<PopoverProps, PopoverSemanticName>;
  children?: JSX.Element;
}

export interface PopoverRef {
  forceAlign?: () => void;
  nativeElement?: unknown;
}

function hasTrigger(trigger: PopoverTrigger | PopoverTrigger[] | undefined, target: PopoverTrigger): boolean {
  const t = trigger ?? "hover";
  return Array.isArray(t) ? t.includes(target) : t === target;
}

function resolvePopoverBg(color: string | undefined, tokenBg: string, token: Record<string, unknown>): string {
  if (!color) return tokenBg;
  if (color in ANTD_PRESET_COLOR_HEX) {
    return String(token[`${color}6`] ?? ANTD_PRESET_COLOR_HEX[color as AntdPresetColorKey]);
  }
  return color;
}

export function Popover(props: PopoverProps): JSX.Element {
  const { token } = useToken();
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

  cleanup(clearTimers);

  const hasTitle = () => props.title !== undefined && props.title !== null && props.title !== false && props.title !== "";
  const hasContent = () =>
    props.content !== undefined && props.content !== null && props.content !== false && props.content !== "";
  const hasBody = () => hasTitle() || hasContent();

  const applyOpen = (next: boolean) => {
    if (props.disabled && next) return;
    if (next && !hasBody()) return;
    setOpen(next);
  };

  const scheduleEnter = () => {
    if (props.disabled || !hasBody()) return;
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
  const bgColor = () =>
    resolvePopoverBg(props.color, token().colorBgElevated, token() as unknown as Record<string, unknown>);
  const showArrow = () => props.arrow !== false;

  const fgColor = () => {
    if (!props.color) return undefined;
    const rgb = parseColorToRgb(bgColor());
    if (rgb.a < 0.25) return token().colorText;
    const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return lum > 0.65 ? "rgba(0,0,0,0.88)" : "#ffffff";
  };

  const titleStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    fontWeight: "600",
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: fgColor() ?? token().colorTextHeading,
  });

  const contentStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: fgColor() ?? token().colorText,
  });

  return (
    <View
      ref={(el) => anchorRef.set(el)}
      class={cx(props.rootClass)}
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
        open={Boolean(open() && hasBody() && !props.disabled)}
        anchor={anchorRef()}
        placement={props.placement ?? "top"}
        arrow={showArrow()}
        arrowColor={bgColor()}
        offset={showArrow() ? 10 : 6}
        zIndex={props.zIndex ?? 1030}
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
              minWidth: 177,
              padding: 12,
              borderRadius: token().borderRadiusLG,
              backgroundColor: bgColor(),
              boxShadow: token().boxShadowSecondary,
              borderWidth: token().isDark ? 1 : 0,
              borderColor: token().colorBorderSecondary,
            },
            semantic().styles.root,
            semantic().styles.container,
          )}
        >
          <If when={hasTitle()}>
            <View
              class={semantic().classes.title}
              style={mergeStyles({ marginBottom: hasContent() ? 8 : 0 }, semantic().styles.title)}
            >
              {renderNode(props.title, titleStyle())}
            </View>
          </If>
          <If when={hasContent()}>
            <View class={semantic().classes.content} style={semantic().styles.content}>
              {renderNode(props.content, contentStyle())}
            </View>
          </If>
        </View>
      </PopupOverlay>
    </View>
  );
}

export default Popover;
