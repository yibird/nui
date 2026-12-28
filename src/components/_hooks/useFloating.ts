import { cleanup, signal, windowSize } from "nsh";
import type { Placement, Point, ViewRef } from "nsh";
import { TriggerActionContext } from "../_internal/TriggerContext";
import {
  computeFloatingPosition,
  mapAntdPlacement,
  type AntdPlacement,
  type ComputedFloatingPosition,
  type FloatingRect,
  type FloatingSize,
} from "../_utils/floating";
import { isArray, isUndefined } from "../_utils/is";
import { useMergedState } from "./useMergedState";

export type FloatingTriggerType = "hover" | "click" | "focus" | "contextMenu" | "contextmenu";

export interface UseFloatingOptions {
  open?: () => boolean | undefined;
  defaultOpen?: () => boolean | undefined;
  placement?: () => AntdPlacement | undefined;
  trigger?: () => FloatingTriggerType | FloatingTriggerType[] | undefined;
  disabled?: () => boolean;
  /** Whether the floating element has renderable content (blocks opening when false) */
  canOpen?: () => boolean;
  /** Prevent outside/cancel dismissal while async action is busy (e.g., Popconfirm loading) */
  preventDismiss?: () => boolean;
  /** Hover open delay in seconds (default `0.1`) */
  mouseEnterDelay?: () => number | undefined;
  /** Hover close delay in seconds (default `0.1`) */
  mouseLeaveDelay?: () => number | undefined;
  /** Gap between reference and floating element */
  offset?: number;
  /** Viewport edge padding */
  margin?: number;
  /** Enable automatic side flipping on overflow (default `true`) */
  flip?: boolean;
  /** Enable cross-axis clamping within viewport (default `true`) */
  shift?: boolean;
  onOpenChange?: (open: boolean, source: "trigger" | "outside" | "cancel" | "api") => void;
  afterOpenChange?: (open: boolean) => void;
  onBeforeOpen?: () => void;
  onAfterClose?: () => void;
}

export interface UseFloatingReturn {
  open: () => boolean;
  setOpen: (next: boolean, source?: "trigger" | "outside" | "cancel" | "api") => void;
  toggle: () => void;
  anchorRef: () => ViewRef | null;
  setAnchorRef: (el: ViewRef | null) => void;
  contextPoint: () => Point | null;
  anchor: () => ViewRef | Point | null;
  actualPlacement: () => Placement;
  setActualPlacement: (p: Placement) => void;
  referenceRect: () => FloatingRect | null;
  measureReference: (target?: ViewRef | null) => Promise<FloatingRect | null>;
  computeCoords: (floatingSize: FloatingSize, overrideRef?: FloatingRect | null) => ComputedFloatingPosition | null;
  hasTrigger: (target: FloatingTriggerType) => boolean;
  clearTimers: () => void;
  referenceHandlers: {
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onPress?: () => void;
    onFocusIn?: () => void;
    onFocusOut?: () => void;
    onContextMenu?: (e: { pagePosition: Point }) => void;
  };
  forwardTriggerPress: () => void;
  floatingHandlers: {
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onPressOutside: () => void;
    onCancel: () => void;
  };
}

function matchTrigger(
  trigger: FloatingTriggerType | FloatingTriggerType[] | undefined,
  target: FloatingTriggerType,
): boolean {
  const list = isUndefined(trigger) ? ["hover"] : isArray(trigger) ? trigger : [trigger];
  if (target === "contextMenu" || target === "contextmenu") {
    return list.includes("contextMenu") || list.includes("contextmenu");
  }
  return list.includes(target);
}

/**
 * Reusable floating interaction & positioning hook for Tooltip, Popover,
 * Popconfirm, Dropdown, and custom anchored overlays on NSH.
 */
export function useFloating(options: UseFloatingOptions = {}): UseFloatingReturn {
  const anchorRef = signal<ViewRef | null>(null);
  const contextPoint = signal<Point | null>(null);
  const referenceRect = signal<FloatingRect | null>(null);
  const actualPlacement = signal<Placement>(mapAntdPlacement(options.placement?.() ?? "top").placement);
  const parentTrigger = TriggerActionContext();

  let enterTimer: ReturnType<typeof setTimeout> | undefined;
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  let firedThisTurn = false;
  let disposed = false;

  const [open, setMergedOpen] = useMergedState<boolean>(false, {
    value: () => options.open?.(),
    defaultValue: () => options.defaultOpen?.(),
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
    disposed = true;
    clearTimers();
  });

  const hasTrigger = (target: FloatingTriggerType) => matchTrigger(options.trigger?.(), target);

  const setOpen = (next: boolean, source: "trigger" | "outside" | "cancel" | "api" = "api") => {
    if (disposed) return;
    if (next) {
      if (options.disabled?.()) return;
      if (options.canOpen && !options.canOpen()) return;
      options.onBeforeOpen?.();
    } else {
      contextPoint.set(null);
      options.onAfterClose?.();
    }
    const prev = open();
    setMergedOpen(next);
    if (next !== prev) {
      options.onOpenChange?.(next, source);
      options.afterOpenChange?.(next);
    }
  };

  const toggle = () => setOpen(!open(), "trigger");

  const scheduleEnter = () => {
    if (options.disabled?.() || (options.canOpen && !options.canOpen())) return;
    clearTimers();
    const delayMs = Math.max(0, Math.round((options.mouseEnterDelay?.() ?? 0.1) * 1000));
    if (delayMs === 0) setOpen(true, "trigger");
    else enterTimer = setTimeout(() => setOpen(true, "trigger"), delayMs);
  };

  const scheduleLeave = () => {
    clearTimers();
    const delayMs = Math.max(0, Math.round((options.mouseLeaveDelay?.() ?? 0.1) * 1000));
    if (delayMs === 0) {
      if (!options.preventDismiss?.()) setOpen(false, "trigger");
    } else {
      leaveTimer = setTimeout(() => {
        if (!options.preventDismiss?.()) setOpen(false, "trigger");
      }, delayMs);
    }
  };

  const fireClickTrigger = () => {
    if (firedThisTurn) return;
    firedThisTurn = true;
    queueMicrotask(() => {
      firedThisTurn = false;
    });
    contextPoint.set(null);
    toggle();
  };

  const forwardTriggerPress = () => {
    if (hasTrigger("click") && !options.disabled?.()) {
      fireClickTrigger();
    }
    parentTrigger.onTriggerPress?.();
  };

  const measureReference = async (target?: ViewRef | null): Promise<FloatingRect | null> => {
    const el = target ?? anchorRef();
    if (!el) {
      referenceRect.set(null);
      return null;
    }
    try {
      const m = await el.measure();
      if (!m || disposed) return null;
      const r: FloatingRect = {
        x: m.pagePosition.x,
        y: m.pagePosition.y,
        width: m.bounds.size.width,
        height: m.bounds.size.height,
      };
      referenceRect.set(r);
      return r;
    } catch {
      return null;
    }
  };

  const computeCoords = (
    floatingSize: FloatingSize,
    overrideRef?: FloatingRect | null,
  ): ComputedFloatingPosition | null => {
    const ref = overrideRef ?? referenceRect();
    if (!ref) return null;
    const ws = windowSize();
    return computeFloatingPosition({
      reference: ref,
      floating: floatingSize,
      viewport: { width: ws.width || 800, height: ws.height || 600 },
      placement: options.placement?.() ?? "top",
      offset: options.offset,
      margin: options.margin,
      flip: options.flip,
      shift: options.shift,
    });
  };

  return {
    open,
    setOpen,
    toggle,
    anchorRef,
    setAnchorRef: (el) => anchorRef.set(el),
    contextPoint,
    anchor: () => contextPoint() ?? anchorRef(),
    actualPlacement,
    setActualPlacement: (p) => actualPlacement.set(p),
    referenceRect,
    measureReference,
    computeCoords,
    hasTrigger,
    clearTimers,
    referenceHandlers: {
      onMouseEnter: () => {
        if (hasTrigger("hover")) scheduleEnter();
      },
      onMouseLeave: () => {
        if (hasTrigger("hover")) scheduleLeave();
      },
      onPress: () => {
        if (hasTrigger("click")) fireClickTrigger();
      },
      onFocusIn: () => {
        if (hasTrigger("focus")) setOpen(true, "trigger");
      },
      onFocusOut: () => {
        if (hasTrigger("focus") && !options.preventDismiss?.()) setOpen(false, "trigger");
      },
      onContextMenu: hasTrigger("contextMenu")
        ? (e) => {
            if (options.disabled?.()) return;
            contextPoint.set(e.pagePosition);
            setOpen(true, "trigger");
          }
        : undefined,
    },
    forwardTriggerPress,
    floatingHandlers: {
      onMouseEnter: () => {
        if (hasTrigger("hover")) clearTimers();
      },
      onMouseLeave: () => {
        if (hasTrigger("hover")) scheduleLeave();
      },
      onPressOutside: () => {
        if (options.preventDismiss?.()) return;
        if (hasTrigger("click") || hasTrigger("contextMenu")) {
          setOpen(false, "outside");
        }
      },
      onCancel: () => {
        if (!options.preventDismiss?.()) setOpen(false, "cancel");
      },
    },
  };
}
