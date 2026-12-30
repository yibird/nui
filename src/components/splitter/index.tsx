import { batch, cleanup, computed, context, PanResponder, signal, View } from "nsh";
import type { JSX, ViewRef, ViewStyle } from "nsh";
import { useThrottle } from "../_hooks";
import { motionDuration } from "../_internal";
import { genUid, isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { Down, Left, renderTintedNode, Right, Up } from "../_icons";
import type { SplitterOrientation, SplitterPanelProps, SplitterProps, SplitterContextValue } from "./types";

export type { SplitterOrientation, SplitterSemanticName, SplitterCollapsibleConfig, SplitterPanelProps, PanelProps, SplitterProps, SplitterContextValue } from "./types";

interface RegisteredPanel {
  id: string;
  getProps: () => SplitterPanelProps;
}

export const SplitterContext = context<SplitterContextValue | null>(null);

const BAR_TRIGGER_SIZE = 6;
const BAR_LINE_SIZE = 2;
const BAR_GRIP_LENGTH = 20;

function resolveMetric(val: number | string | undefined, available: number): number | undefined {
  if (val === undefined) return undefined;
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (trimmed.endsWith("%")) {
      const pct = parseFloat(trimmed);
      if (Number.isFinite(pct)) return (pct / 100) * available;
    }
    const px = parseFloat(trimmed);
    if (Number.isFinite(px)) return px;
  }
  return undefined;
}

function getCollapsibleFlags(c: SplitterPanelProps["collapsible"]): {
  start: boolean;
  end: boolean;
  showCollapsibleIcon: boolean | "auto";
} {
  if (!c) return { start: false, end: false, showCollapsibleIcon: "auto" };
  if (c === true) return { start: true, end: true, showCollapsibleIcon: "auto" };
  return {
    start: Boolean(c.start),
    end: Boolean(c.end),
    showCollapsibleIcon: c.showCollapsibleIcon ?? "auto",
  };
}

function SplitterComponent(props: SplitterProps): JSX.Element {
  const { token } = useToken();
  const panels = signal<RegisteredPanel[]>([]);
  const containerSize = signal<number>(0);
  const sizes = signal<number[]>([]);
  const draggingBar = signal<number | null>(null);
  const lazyOffset = signal<number>(0);
  const isAnimatingCollapse = signal<boolean>(false);

  let dragStartSizes: number[] = [];
  let cachedBeforeCollapse: Record<number, number> = {};
  let collapseTimer: ReturnType<typeof setTimeout> | null = null;
  let rootRef: ViewRef | null = null;

  cleanup(() => {
    if (collapseTimer !== null) {
      clearTimeout(collapseTimer);
      collapseTimer = null;
    }
  });

  // Matches antdv-next: explicit `orientation` takes precedence over `vertical`
  const orientation = computed<SplitterOrientation>(() => {
    if (props.orientation !== undefined) return props.orientation;
    if (props.vertical) return "vertical";
    return props.layout ?? "horizontal";
  });

  const isVertical = () => orientation() === "vertical";
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const getAvailable = (): number => Math.max(0, containerSize());

  const computeInitialSizes = (): number[] => {
    const list = panels();
    const n = list.length;
    if (n === 0) return [];
    const avail = getAvailable();
    if (avail <= 0) return [];

    const mins = list.map((p) => resolveMetric(p.getProps().min, avail) ?? 0);
    const maxs = list.map((p, i) => Math.max(mins[i]!, resolveMetric(p.getProps().max, avail) ?? avail));
    const result: Array<number | undefined> = new Array(n).fill(undefined);

    let used = 0;
    const flexIndices: number[] = [];
    for (let i = 0; i < n; i += 1) {
      const pp = list[i]!.getProps();
      const raw = resolveMetric(pp.size ?? pp.defaultSize, avail);
      if (raw !== undefined) {
        const allowZero = raw === 0 && Boolean(pp.collapsible);
        const v = allowZero ? 0 : clamp(raw, mins[i]!, maxs[i]!);
        result[i] = v;
        used += v;
      } else {
        flexIndices.push(i);
      }
    }

    // Iteratively distribute remaining space across unclamped flex panels
    let remaining = Math.max(0, avail - used);
    let open = flexIndices.slice();
    while (open.length > 0) {
      const share = remaining / open.length;
      const nextOpen: number[] = [];
      let clampedAny = false;
      for (const idx of open) {
        if (share < mins[idx]!) {
          result[idx] = mins[idx]!;
          remaining = Math.max(0, remaining - mins[idx]!);
          clampedAny = true;
        } else if (share > maxs[idx]!) {
          result[idx] = maxs[idx]!;
          remaining = Math.max(0, remaining - maxs[idx]!);
          clampedAny = true;
        } else {
          nextOpen.push(idx);
        }
      }
      if (!clampedAny) {
        for (const idx of nextOpen) result[idx] = share;
        break;
      }
      open = nextOpen;
    }

    return result.map((v, i) => v ?? clamp(0, mins[i]!, maxs[i]!));
  };

  const ensureSizes = (): number[] => {
    const list = panels();
    const cur = sizes();
    if (cur.length === list.length && cur.length > 0 && cur.some((v) => v > 0)) {
      return list.map((p, i) => {
        const controlled = p.getProps().size;
        if (controlled !== undefined) {
          return resolveMetric(controlled, getAvailable()) ?? cur[i];
        }
        return cur[i];
      });
    }
    return computeInitialSizes();
  };

  const clampDelta = (base: number[], barIndex: number, rawDelta: number): number => {
    const list = panels();
    const leftIdx = barIndex - 1;
    const rightIdx = barIndex;
    if (leftIdx < 0 || rightIdx >= list.length || base.length !== list.length) return 0;

    const avail = getAvailable();
    const leftProps = list[leftIdx].getProps();
    const rightProps = list[rightIdx].getProps();
    const pairTotal = base[leftIdx] + base[rightIdx];

    const leftMin = resolveMetric(leftProps.min, avail) ?? 0;
    const leftMax = resolveMetric(leftProps.max, avail) ?? pairTotal;
    const rightMin = resolveMetric(rightProps.min, avail) ?? 0;
    const rightMax = resolveMetric(rightProps.max, avail) ?? pairTotal;

    const minLeft = Math.max(leftMin, pairTotal - rightMax);
    const maxLeft = Math.min(leftMax, pairTotal - rightMin);

    const nextLeft = clamp(base[leftIdx] + rawDelta, minLeft, Math.max(minLeft, maxLeft));
    return nextLeft - base[leftIdx];
  };

  const applyDelta = (base: number[], barIndex: number, rawDelta: number): number[] => {
    const list = panels();
    const leftIdx = barIndex - 1;
    const rightIdx = barIndex;
    if (leftIdx < 0 || rightIdx >= list.length || base.length !== list.length) return base;

    const delta = clampDelta(base, barIndex, rawDelta);
    const pairTotal = base[leftIdx] + base[rightIdx];
    const nextLeft = base[leftIdx] + delta;
    const nextRight = Math.max(0, pairTotal - nextLeft);

    const next = base.slice();
    next[leftIdx] = nextLeft;
    next[rightIdx] = nextRight;
    return next;
  };

  const runCollapseMotion = () => {
    const enabled = props.collapsible?.motion !== false && token().motion !== false;
    if (!enabled) return;
    if (collapseTimer !== null) clearTimeout(collapseTimer);
    isAnimatingCollapse.set(true);
    rootRef?.animateLayout({ type: "bezier", bezier: [0.645, 0.045, 0.355, 1], duration: 300 });
    collapseTimer = setTimeout(() => {
      collapseTimer = null;
      isAnimatingCollapse.set(false);
    }, 320);
  };

  const ctxValue: SplitterContextValue = {
    orientation,
    lazy: () => Boolean(props.lazy),
    lazyOffset: () => lazyOffset(),
    destroyOnHidden: () => Boolean(props.destroyOnHidden),
    isAnimatingCollapse: () => isAnimatingCollapse(),
    panelClass: () => sem().classes.panel,
    panelStyle: () => sem().styles.panel,
    draggerClass: () => sem().classes.dragger,
    draggerStyle: () => sem().styles.dragger,
    register(id, getProps) {
      panels.update((prev) => (prev.some((p) => p.id === id) ? prev : [...prev, { id, getProps }]));
      return () => {
        panels.update((prev) => prev.filter((p) => p.id !== id));
      };
    },
    getIndex(id) {
      return panels().findIndex((p) => p.id === id);
    },
    getPanelSize(id) {
      const idx = panels().findIndex((p) => p.id === id);
      if (idx === -1) return undefined;
      return ensureSizes()[idx];
    },
    startDrag(barIndex) {
      dragStartSizes = ensureSizes().slice();
      draggingBar.set(barIndex);
      lazyOffset.set(0);
      props.onResizeStart?.(dragStartSizes);
    },
    updateDrag(barIndex, delta) {
      if (props.lazy) {
        lazyOffset.set(clampDelta(dragStartSizes, barIndex, delta));
        return;
      }
      const next = applyDelta(dragStartSizes, barIndex, delta);
      sizes.set(next);
      props.onResize?.(next);
    },
    endDrag(barIndex, delta) {
      const next = applyDelta(dragStartSizes, barIndex, delta);
      const changed = next.some((v, i) => Math.abs(v - (dragStartSizes[i] ?? 0)) > 0.01);
      batch(() => {
        sizes.set(next);
        draggingBar.set(null);
        lazyOffset.set(0);
      });
      if (props.lazy && changed) {
        props.onResize?.(next);
      }
      props.onResizeEnd?.(next);
    },
    resetBar(barIndex) {
      const list = panels();
      const leftIdx = barIndex - 1;
      const rightIdx = barIndex;
      const cur = ensureSizes().slice();
      const init = computeInitialSizes();
      if (leftIdx < 0 || rightIdx >= list.length || init.length !== list.length || cur.length !== list.length) {
        props.onDraggerDoubleClick?.(Math.max(0, leftIdx));
        return;
      }
      const pairTotal = cur[leftIdx] + cur[rightIdx];
      const initTotal = init[leftIdx] + init[rightIdx];
      if (initTotal > 0) {
        const nextLeft = (init[leftIdx] / initTotal) * pairTotal;
        cur[leftIdx] = nextLeft;
        cur[rightIdx] = Math.max(0, pairTotal - nextLeft);
      }
      runCollapseMotion();
      sizes.set(cur);
      props.onResize?.(cur);
      props.onResizeEnd?.(cur);
      props.onDraggerDoubleClick?.(leftIdx);
    },
    isDraggingBar(barIndex) {
      return draggingBar() === barIndex;
    },
    isBarResizable(barIndex) {
      const list = panels();
      const leftIdx = barIndex - 1;
      const rightIdx = barIndex;
      const left = list[leftIdx]?.getProps();
      const right = list[rightIdx]?.getProps();
      if (left?.resizable === false || right?.resizable === false) return false;
      const cur = ensureSizes();
      if (cur.length === list.length && ((cur[leftIdx] ?? 1) <= 0.5 || (cur[rightIdx] ?? 1) <= 0.5)) {
        return false;
      }
      return true;
    },
    getPanelCollapsible(panelIndex) {
      return getCollapsibleFlags(panels()[panelIndex]?.getProps().collapsible);
    },
    isPanelCollapsed(panelIndex) {
      const s = ensureSizes();
      return (s[panelIndex] ?? 1) <= 0.5;
    },
    toggleCollapse(panelIndex) {
      const list = panels();
      const cur = ensureSizes().slice();
      if (cur.length !== list.length || list.length < 2) return;
      const preferred = panelIndex === list.length - 1 ? panelIndex - 1 : panelIndex + 1;
      let neighbor = preferred;
      if (cur[neighbor] <= 0.5) {
        const alt = cur.findIndex((sz, idx) => idx !== panelIndex && sz > 0.5);
        if (alt !== -1) neighbor = alt;
      }
      const isCollapsed = cur[panelIndex] <= 0.5;

      if (isCollapsed) {
        if (cur[neighbor] <= 0.5) return;
        const avail = containerSize() || cur.reduce((a, b) => a + b, 0);
        const neighborMin = resolveMetric(list[neighbor]!.getProps().min, avail) ?? 0;
        const maxTake = Math.max(0, cur[neighbor] - neighborMin);
        const restore = cachedBeforeCollapse[panelIndex] ?? cur[neighbor] / 2;
        const delta = Math.min(restore, maxTake);
        if (delta <= 0) return;
        cur[panelIndex] = delta;
        cur[neighbor] = Math.max(0, cur[neighbor] - delta);
      } else {
        cachedBeforeCollapse[panelIndex] = cur[panelIndex];
        cur[neighbor] += cur[panelIndex];
        cur[panelIndex] = 0;
      }

      runCollapseMotion();
      sizes.set(cur);
      props.onResize?.(cur);
      props.onCollapse?.(cur.map((v) => v <= 0.5), cur);
    },
    draggerIcon: () => props.draggerIcon,
    collapsibleIcon: () => props.collapsible?.icon,
  };

  return (
    <SplitterContext.Provider value={ctxValue}>
      <View
        ref={(r) => {
          rootRef = r;
        }}
        class={cx(props.rootClass, props.class, sem().classes.root)}
        testID={props.testID}
        onLayout={(e) => {
          const next = isVertical() ? e.bounds.size.height : e.bounds.size.width;
          if (next <= 0) return;
          if (Math.abs(next - containerSize()) > 1) {
            const prevAvail = containerSize();
            containerSize.set(next);
            const cur = sizes();
            if (cur.length === panels().length && prevAvail > 0 && cur.length > 0 && cur.some((v) => v > 0.5)) {
              const ratio = next / prevAvail;
              sizes.set(cur.map((v) => v * ratio));
            } else {
              const init = computeInitialSizes();
              if (init.length > 0 && (sizes().length !== init.length || cur.every((v) => v <= 0.5))) {
                sizes.set(init);
              }
            }
          }
        }}
        style={mergeStyles(
          {
            display: "flex",
            flexDirection: isVertical() ? "column" : "row",
            alignItems: "stretch",
            width: "100%",
            height: "100%",
            position: "relative",
            overflow: "hidden",
          },
          sem().styles.root,
          props.style,
        )}
      >
        {props.children}
      </View>
    </SplitterContext.Provider>
  );
}

interface SplitBarProps {
  barIndex: number;
}

function SplitBar(props: SplitBarProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const ctx = SplitterContext()!;
  const hovered = signal(false);
  const prevBtnHover = signal(false);
  const nextBtnHover = signal(false);
  let lastTapAt = 0;

  const isVert = () => ctx.orientation() === "vertical";
  const resizable = () => ctx.isBarResizable(props.barIndex);
  const dragging = () => ctx.isDraggingBar(props.barIndex);

  const prevCollapsed = () => ctx.isPanelCollapsed(props.barIndex - 1);
  const nextCollapsed = () => ctx.isPanelCollapsed(props.barIndex);
  const prevCollapsible = () => ctx.getPanelCollapsible(props.barIndex - 1);
  const nextCollapsible = () => ctx.getPanelCollapsible(props.barIndex);

  const showStartBtn = () => {
    const cfg = prevCollapsible();
    if (cfg.showCollapsibleIcon === false) return false;
    if (nextCollapsed()) return false;
    return cfg.end || prevCollapsed();
  };
  const showEndBtn = () => {
    const cfg = nextCollapsible();
    if (cfg.showCollapsibleIcon === false) return false;
    if (prevCollapsed()) return false;
    return cfg.start || nextCollapsed();
  };

  const startBtnOpacity = () => {
    if (prevCollapsible().showCollapsibleIcon === true || prevCollapsed()) return 1;
    return hovered() || dragging() ? 1 : 0;
  };
  const endBtnOpacity = () => {
    if (nextCollapsible().showCollapsibleIcon === true || nextCollapsed()) return 1;
    return hovered() || dragging() ? 1 : 0;
  };

  const throttledUpdateDrag = useThrottle(
    (delta: number) => {
      if (resizable()) ctx.updateDrag(props.barIndex, delta);
    },
    16,
    { leading: true, trailing: true },
  );

  const dragDeltaOf = (dx: number, dy: number) => (isVert() ? dy : isRtl() ? -dx : dx);

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => resizable(),
    onMoveShouldSetPanResponder: () => resizable(),
    onPanResponderGrant: () => {
      if (resizable()) ctx.startDrag(props.barIndex);
    },
    onPanResponderMove: (_e, g) => {
      if (resizable()) throttledUpdateDrag(dragDeltaOf(g.dx, g.dy));
    },
    onPanResponderRelease: (_e, g) => {
      throttledUpdateDrag.cancel();
      const delta = dragDeltaOf(g.dx, g.dy);
      if (resizable()) ctx.endDrag(props.barIndex, delta);
      if (Math.abs(delta) < 3) {
        const now = Date.now();
        if (now - lastTapAt < 320) {
          lastTapAt = 0;
          ctx.resetBar(props.barIndex);
        } else {
          lastTapAt = now;
        }
      }
    },
    onPanResponderTerminate: (_e, g) => {
      throttledUpdateDrag.cancel();
      if (resizable()) ctx.endDrag(props.barIndex, dragDeltaOf(g.dx, g.dy));
    },
  });

  const barLineColor = () => {
    const t = token();
    if (!resizable()) return t.controlItemBgHover;
    if (dragging()) return t.controlItemBgActiveHover;
    if (hovered()) return t.controlItemBgActive;
    return t.controlItemBgHover;
  };

  const startBtnPos = (): ViewStyle => {
    if (isVert()) {
      return prevCollapsed()
        ? { top: BAR_TRIGGER_SIZE / 2, left: "50%", marginLeft: -12 }
        : { bottom: BAR_TRIGGER_SIZE / 2, left: "50%", marginLeft: -12 };
    }
    const onLeft = isRtl() ? !prevCollapsed() : prevCollapsed();
    return onLeft
      ? { left: BAR_TRIGGER_SIZE / 2, top: "50%", marginTop: -12 }
      : { right: BAR_TRIGGER_SIZE / 2, top: "50%", marginTop: -12 };
  };

  const endBtnPos = (): ViewStyle => {
    if (isVert()) {
      return nextCollapsed()
        ? { bottom: BAR_TRIGGER_SIZE / 2, left: "50%", marginLeft: -12 }
        : { top: BAR_TRIGGER_SIZE / 2, left: "50%", marginLeft: -12 };
    }
    const onRight = isRtl() ? !nextCollapsed() : nextCollapsed();
    return onRight
      ? { right: BAR_TRIGGER_SIZE / 2, top: "50%", marginTop: -12 }
      : { left: BAR_TRIGGER_SIZE / 2, top: "50%", marginTop: -12 };
  };

  return (
    <View
      style={{
        position: "relative",
        width: isVert() ? "100%" : 0,
        height: isVert() ? 0 : "100%",
        flexShrink: 0,
        zIndex: dragging() ? 10 : 4,
      }}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
    >
      {/* Centered 6px interactive dragger hit zone matching antdv-next */}
      <View
        role="adjustable"
        focusable={resizable()}
        focusVisibleStyle={{
          outlineWidth: 2,
          outlineOffset: 1,
          outlineColor: token().colorPrimaryBorder,
          outlineStyle: "solid",
        }}
        onKeyDown={
          resizable()
            ? (e) => {
                const decKey = isVert() ? "ArrowUp" : isRtl() ? "ArrowRight" : "ArrowLeft";
                const incKey = isVert() ? "ArrowDown" : isRtl() ? "ArrowLeft" : "ArrowRight";
                if (e.key !== decKey && e.key !== incKey) return;
                const delta = e.key === decKey ? -20 : 20;
                ctx.startDrag(props.barIndex);
                ctx.endDrag(props.barIndex, delta);
              }
            : undefined
        }
        class={ctx.draggerClass()}
        style={mergeStyles(
          {
            position: "absolute",
            top: isVert() ? -(BAR_TRIGGER_SIZE / 2) : 0,
            left: isVert() ? 0 : -(BAR_TRIGGER_SIZE / 2),
            width: isVert() ? "100%" : BAR_TRIGGER_SIZE,
            height: isVert() ? BAR_TRIGGER_SIZE : "100%",
            alignItems: "center",
            justifyContent: "center",
            cursor: resizable() ? (isVert() ? "row-resize" : "col-resize") : "default",
            zIndex: resizable() ? (dragging() ? 2 : 1) : 0,
          },
          ctx.draggerStyle(),
        )}
        {...pan.panHandlers}
      >
        {/* Full-length 2px divider rail (::before) */}
        <View
          style={{
            width: isVert() ? "100%" : BAR_LINE_SIZE,
            height: isVert() ? BAR_LINE_SIZE : "100%",
            backgroundColor: barLineColor(),
            pointerEvents: "none",
            transitionProperty: "background-color",
            transitionDuration: motionDuration(token(), 200),
          }}
        />
        {/* Centered 20px grip indicator (::after) or custom draggerIcon */}
        <If when={resizable() && isEmptyNode(ctx.draggerIcon())}>
          <View
            style={{
              position: "absolute",
              width: isVert() ? BAR_GRIP_LENGTH : BAR_LINE_SIZE,
              height: isVert() ? BAR_LINE_SIZE : BAR_GRIP_LENGTH,
              borderRadius: 1,
              backgroundColor: dragging() ? token().colorPrimary : token().colorFill,
              pointerEvents: "none",
              transitionProperty: "background-color",
              transitionDuration: motionDuration(token(), 200),
            }}
          />
        </If>
        <If when={resizable() && !isEmptyNode(ctx.draggerIcon())}>
          <View style={{ position: "absolute", pointerEvents: "none" }}>
            {renderTintedNode(
              ctx.draggerIcon(),
              () => (dragging() ? token().colorPrimary : token().colorFill),
              { color: dragging() ? token().colorPrimary : token().colorFill },
            )}
          </View>
        </If>
      </View>

      {/* Lazy preview bar (opacity 0.2 per antdv-next) */}
      <If when={dragging() && ctx.lazy()}>
        <View
          style={{
            position: "absolute",
            top: isVert() ? -(BAR_LINE_SIZE / 2) : 0,
            left: isVert() ? 0 : -(BAR_LINE_SIZE / 2),
            width: isVert() ? "100%" : BAR_LINE_SIZE,
            height: isVert() ? BAR_LINE_SIZE : "100%",
            backgroundColor: token().colorPrimary,
            opacity: 0.2,
            pointerEvents: "none",
            transform: isVert()
              ? [{ translateY: ctx.lazyOffset() }]
              : [{ translateX: ctx.lazyOffset() }],
            zIndex: 9,
          }}
        />
      </If>

      {/* Collapse / restore start panel button (12x24 horiz / 24x12 vert) */}
      <If when={showStartBtn()}>
        <View
          role="button"
          focusable
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineOffset: 1,
            outlineColor: token().colorPrimaryBorder,
            outlineStyle: "solid",
          }}
          accessibilityLabel="Toggle start panel"
          onPress={() => ctx.toggleCollapse(props.barIndex - 1)}
          onMouseEnter={() => prevBtnHover.set(true)}
          onMouseLeave={() => prevBtnHover.set(false)}
          style={mergeStyles(
            {
              position: "absolute",
              width: isVert() ? 24 : 12,
              height: isVert() ? 12 : 24,
              borderRadius: token().borderRadiusXS,
              backgroundColor: prevBtnHover() ? token().controlItemBgActive : token().controlItemBgHover,
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              opacity: startBtnOpacity(),
              pointerEvents: startBtnOpacity() === 0 ? "none" : "auto",
              zIndex: 1000,
              transitionProperty: "opacity, background-color",
              transitionDuration: motionDuration(token(), 200),
            },
            startBtnPos(),
          )}
        >
          {!isEmptyNode(ctx.collapsibleIcon()?.start)
            ? renderTintedNode(ctx.collapsibleIcon()?.start, () => token().colorText)
            : isVert()
              ? (prevCollapsed() ? <Down size={10} color={token().colorText} /> : <Up size={10} color={token().colorText} />)
              : ((isRtl() ? !prevCollapsed() : prevCollapsed()) ? <Right size={10} color={token().colorText} /> : <Left size={10} color={token().colorText} />)}
        </View>
      </If>

      {/* Collapse / restore end panel button (12x24 horiz / 24x12 vert) */}
      <If when={showEndBtn()}>
        <View
          role="button"
          focusable
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineOffset: 1,
            outlineColor: token().colorPrimaryBorder,
            outlineStyle: "solid",
          }}
          accessibilityLabel="Toggle end panel"
          onPress={() => ctx.toggleCollapse(props.barIndex)}
          onMouseEnter={() => nextBtnHover.set(true)}
          onMouseLeave={() => nextBtnHover.set(false)}
          style={mergeStyles(
            {
              position: "absolute",
              width: isVert() ? 24 : 12,
              height: isVert() ? 12 : 24,
              borderRadius: token().borderRadiusXS,
              backgroundColor: nextBtnHover() ? token().controlItemBgActive : token().controlItemBgHover,
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              opacity: endBtnOpacity(),
              pointerEvents: endBtnOpacity() === 0 ? "none" : "auto",
              zIndex: 1000,
              transitionProperty: "opacity, background-color",
              transitionDuration: motionDuration(token(), 200),
            },
            endBtnPos(),
          )}
        >
          {!isEmptyNode(ctx.collapsibleIcon()?.end)
            ? renderTintedNode(ctx.collapsibleIcon()?.end, () => token().colorText)
            : isVert()
              ? (nextCollapsed() ? <Up size={10} color={token().colorText} /> : <Down size={10} color={token().colorText} />)
              : ((isRtl() ? !nextCollapsed() : nextCollapsed()) ? <Left size={10} color={token().colorText} /> : <Right size={10} color={token().colorText} />)}
        </View>
      </If>
    </View>
  );
}

export function SplitterPanel(props: SplitterPanelProps): JSX.Element {
  const { token } = useToken();
  const ctx = SplitterContext();
  const panelId = genUid("splitter-panel");

  if (ctx) {
    const unregister = ctx.register(panelId, () => props);
    cleanup(unregister);
  }

  const index = () => ctx?.getIndex(panelId) ?? 0;
  const isVert = () => ctx?.orientation() === "vertical";
  const computedSize = () => ctx?.getPanelSize(panelId);
  const isCollapsed = () => computedSize() === 0;
  const destroyHidden = () => Boolean(props.destroyOnHidden ?? ctx?.destroyOnHidden());

  const motionStyle = (): ViewStyle | undefined => undefined;

  const panelStyle = computed<ViewStyle>(() => {
    const sz = computedSize();
    const padH = isVert() || sz === 0 ? 0 : 1;
    if (sz === undefined || sz <= 0) {
      if (sz === 0) {
        return {
          flexGrow: 0,
          flexShrink: 0,
          width: isVert() ? "100%" : 0,
          height: isVert() ? 0 : "100%",
          paddingHorizontal: 0,
          overflow: "hidden",
        };
      }
      return {
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        paddingHorizontal: padH,
        overflow: "hidden",
      };
    }
    return {
      flexGrow: 0,
      flexShrink: 0,
      width: isVert() ? "100%" : sz,
      height: isVert() ? sz : "100%",
      paddingHorizontal: padH,
      overflow: "hidden",
    };
  });

  return (
    <>
      <If when={ctx !== null && index() > 0}>
        <SplitBar barIndex={index()} />
      </If>
      <View
        class={cx(ctx?.panelClass(), props.class)}
        testID={props.testID}
        style={mergeStyles(panelStyle(), motionStyle(), ctx?.panelStyle(), props.style)}
      >
        <If when={!(isCollapsed() && destroyHidden())}>
          {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
        </If>
      </View>
    </>
  );
}

export const Splitter = Object.assign(SplitterComponent, {
  Panel: SplitterPanel,
});

export default Splitter;
