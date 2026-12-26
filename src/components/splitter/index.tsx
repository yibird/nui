import { cleanup, computed, context, PanResponder, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { genUid, isEmptyNode, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { Icon } from "../icon";

export type SplitterOrientation = "horizontal" | "vertical";
export type SplitterSemanticName = "root" | "panel";

export interface SplitterCollapsibleConfig {
  start?: boolean;
  end?: boolean;
  showCollapsibleIcon?: boolean | "auto";
}

export interface SplitterPanelProps {
  min?: number | string;
  max?: number | string;
  size?: number | string;
  defaultSize?: number | string;
  collapsible?: boolean | SplitterCollapsibleConfig;
  resizable?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export type PanelProps = SplitterPanelProps;

export interface SplitterProps {
  /** @deprecated Please use `orientation` */
  layout?: SplitterOrientation;
  orientation?: SplitterOrientation;
  vertical?: boolean;
  lazy?: boolean;
  draggerIcon?: JSX.Element;
  collapsible?: {
    motion?: boolean;
    icon?: {
      start?: JSX.Element;
      end?: JSX.Element;
    };
  };
  classes?: SemanticClassNamesType<SplitterProps, SplitterSemanticName>;
  styles?: SemanticStylesType<SplitterProps, SplitterSemanticName, ViewStyle>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onResizeStart?: (sizes: number[]) => void;
  onResize?: (sizes: number[]) => void;
  onResizeEnd?: (sizes: number[]) => void;
  onCollapse?: (collapsed: boolean[], sizes: number[]) => void;
  children?: JSX.Element;
}

interface RegisteredPanel {
  id: string;
  getProps: () => SplitterPanelProps;
}

export interface SplitterContextValue {
  orientation: () => SplitterOrientation;
  lazy: () => boolean;
  lazyOffset: () => number;
  panelClass: () => string | undefined;
  panelStyle: () => StyleProp<ViewStyle> | undefined;
  register: (id: string, getProps: () => SplitterPanelProps) => () => void;
  getIndex: (id: string) => number;
  getPanelSize: (id: string) => number | undefined;
  startDrag: (barIndex: number) => void;
  updateDrag: (barIndex: number, delta: number) => void;
  endDrag: (barIndex: number, delta: number) => void;
  isDraggingBar: (barIndex: number) => boolean;
  toggleCollapse: (panelIndex: number) => void;
  isPanelCollapsed: (panelIndex: number) => boolean;
  getPanelCollapsible: (panelIndex: number) => { start: boolean; end: boolean };
  isBarResizable: (barIndex: number) => boolean;
  draggerIcon: () => JSX.Element | undefined;
  collapsibleIcon: () => { start?: JSX.Element; end?: JSX.Element } | undefined;
}

export const SplitterContext = context<SplitterContextValue | null>(null);

const BAR_HIT_SIZE = 8;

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

function getCollapsibleFlags(c: SplitterPanelProps["collapsible"]): { start: boolean; end: boolean } {
  if (!c) return { start: false, end: false };
  if (c === true) return { start: true, end: true };
  return { start: Boolean(c.start), end: Boolean(c.end) };
}

function SplitterComponent(props: SplitterProps): JSX.Element {
  const { token } = useToken();
  const panels = signal<RegisteredPanel[]>([]);
  const containerSize = signal<number>(0);
  const sizes = signal<number[]>([]);
  const draggingBar = signal<number | null>(null);
  const lazyOffset = signal<number>(0);

  let dragStartSizes: number[] = [];
  let cachedBeforeCollapse: Record<number, number> = {};

  const orientation = computed<SplitterOrientation>(() => {
    if (props.vertical) return "vertical";
    return props.orientation ?? props.layout ?? "horizontal";
  });

  const isVertical = () => orientation() === "vertical";
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const getAvailable = (): number => {
    const count = panels().length;
    const bars = Math.max(0, count - 1) * BAR_HIT_SIZE;
    return Math.max(0, containerSize() - bars);
  };

  const computeInitialSizes = (): number[] => {
    const list = panels();
    const n = list.length;
    if (n === 0) return [];
    const avail = getAvailable();
    if (avail <= 0) return [];

    const out: Array<number | undefined> = list.map((p) => {
      const pp = p.getProps();
      return resolveMetric(pp.size ?? pp.defaultSize, avail);
    });

    let used = 0;
    let flexCount = 0;
    for (const v of out) {
      if (v !== undefined) used += v;
      else flexCount += 1;
    }

    const remaining = Math.max(0, avail - used);
    const each = flexCount > 0 ? remaining / flexCount : 0;

    return out.map((v) => (v !== undefined ? v : each));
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
    const init = computeInitialSizes();
    return init;
  };

  const applyDelta = (base: number[], barIndex: number, rawDelta: number): number[] => {
    const list = panels();
    const leftIdx = barIndex - 1;
    const rightIdx = barIndex;
    if (leftIdx < 0 || rightIdx >= list.length || base.length !== list.length) return base;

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
    const nextRight = Math.max(0, pairTotal - nextLeft);

    const next = base.slice();
    next[leftIdx] = nextLeft;
    next[rightIdx] = nextRight;
    return next;
  };

  const ctxValue: SplitterContextValue = {
    orientation,
    lazy: () => Boolean(props.lazy),
    lazyOffset: () => lazyOffset(),
    panelClass: () => sem().classes.panel,
    panelStyle: () => sem().styles.panel,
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
      const list = ensureSizes();
      return list[idx];
    },
    startDrag(barIndex) {
      dragStartSizes = ensureSizes().slice();
      draggingBar.set(barIndex);
      lazyOffset.set(0);
      props.onResizeStart?.(dragStartSizes);
    },
    updateDrag(barIndex, delta) {
      if (props.lazy) {
        lazyOffset.set(delta);
        return;
      }
      const next = applyDelta(dragStartSizes, barIndex, delta);
      sizes.set(next);
      props.onResize?.(next);
    },
    endDrag(barIndex, delta) {
      const next = applyDelta(dragStartSizes, barIndex, delta);
      sizes.set(next);
      draggingBar.set(null);
      lazyOffset.set(0);
      props.onResize?.(next);
      props.onResizeEnd?.(next);
    },
    isDraggingBar(barIndex) {
      return draggingBar() === barIndex;
    },
    isBarResizable(barIndex) {
      const list = panels();
      const left = list[barIndex - 1]?.getProps();
      const right = list[barIndex]?.getProps();
      if (left?.resizable === false || right?.resizable === false) return false;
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
      const neighbor = panelIndex === list.length - 1 ? panelIndex - 1 : panelIndex + 1;
      const isCollapsed = cur[panelIndex] <= 0.5;

      if (isCollapsed) {
        const restore = cachedBeforeCollapse[panelIndex] ?? cur[neighbor] / 2;
        const delta = Math.min(restore, cur[neighbor]);
        cur[panelIndex] = delta;
        cur[neighbor] = Math.max(0, cur[neighbor] - delta);
      } else {
        cachedBeforeCollapse[panelIndex] = cur[panelIndex];
        cur[neighbor] += cur[panelIndex];
        cur[panelIndex] = 0;
      }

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
        class={cx(props.rootClass, props.class, sem().classes.root)}
        testID={props.testID}
        onLayout={(e) => {
          const next = isVertical() ? e.bounds.size.height : e.bounds.size.width;
          if (Math.abs(next - containerSize()) > 1) {
            containerSize.set(next);
            const init = computeInitialSizes();
            if (init.length > 0 && sizes().length !== init.length) {
              sizes.set(init);
            }
          }
        }}
        style={mergeStyles(
          {
            display: "flex",
            flexDirection: isVertical() ? "column" : "row",
            width: "100%",
            height: "100%",
            position: "relative",
            overflow: "hidden",
            backgroundColor: token().colorBgContainer,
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
  const ctx = SplitterContext()!;
  const hovered = signal(false);

  const isVert = () => ctx.orientation() === "vertical";
  const resizable = () => ctx.isBarResizable(props.barIndex);
  const dragging = () => ctx.isDraggingBar(props.barIndex);

  const prevCollapsible = () => ctx.getPanelCollapsible(props.barIndex - 1);
  const nextCollapsible = () => ctx.getPanelCollapsible(props.barIndex);

  const showCollapsePrev = () => prevCollapsible().end || ctx.isPanelCollapsed(props.barIndex - 1);
  const showCollapseNext = () => nextCollapsible().start || ctx.isPanelCollapsed(props.barIndex);

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => resizable(),
    onMoveShouldSetPanResponder: () => resizable(),
    onPanResponderGrant: () => {
      if (resizable()) ctx.startDrag(props.barIndex);
    },
    onPanResponderMove: (_e, g) => {
      if (resizable()) ctx.updateDrag(props.barIndex, isVert() ? g.dy : g.dx);
    },
    onPanResponderRelease: (_e, g) => {
      if (resizable()) ctx.endDrag(props.barIndex, isVert() ? g.dy : g.dx);
    },
    onPanResponderTerminate: (_e, g) => {
      if (resizable()) ctx.endDrag(props.barIndex, isVert() ? g.dy : g.dx);
    },
  });

  const barLineColor = () => {
    const t = token();
    if (dragging()) return t.colorPrimary;
    if (hovered() && resizable()) return t.colorPrimaryBorderHover;
    return t.colorSplit;
  };

  return (
    <View
      style={{
        position: "relative",
        width: isVert() ? "100%" : BAR_HIT_SIZE,
        height: isVert() ? BAR_HIT_SIZE : "100%",
        flexDirection: isVert() ? "row" : "column",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        zIndex: dragging() ? 8 : 4,
      }}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
    >
      <View
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          alignItems: "center",
          justifyContent: "center",
          cursor: resizable() ? (isVert() ? "row-resize" : "col-resize") : "default",
        }}
        {...pan.panHandlers}
      >
        <View
          style={{
            width: isVert() ? "100%" : dragging() ? 3 : 2,
            height: isVert() ? (dragging() ? 3 : 2) : "100%",
            backgroundColor: barLineColor(),
            pointerEvents: "none",
            transitionProperty: "background-color",
            transitionDuration: 150,
          }}
        />
        <If when={!isEmptyNode(ctx.draggerIcon())}>
          <View style={{ position: "absolute", pointerEvents: "none" }}>
            {renderNode(ctx.draggerIcon())}
          </View>
        </If>
      </View>
      <If when={dragging() && ctx.lazy()}>
        <View
          style={{
            position: "absolute",
            width: isVert() ? "100%" : 2,
            height: isVert() ? 2 : "100%",
            backgroundColor: token().colorPrimary,
            opacity: 0.7,
            pointerEvents: "none",
            transform: isVert()
              ? [{ translateY: ctx.lazyOffset() }]
              : [{ translateX: ctx.lazyOffset() }],
            zIndex: 9,
          }}
        />
      </If>
      <If when={showCollapsePrev() && (hovered() || ctx.isPanelCollapsed(props.barIndex - 1))}>
        <View
          role="button"
          onPress={() => ctx.toggleCollapse(props.barIndex - 1)}
          style={{
            position: "absolute",
            top: isVert() ? -14 : "50%",
            left: isVert() ? "50%" : -12,
            marginTop: isVert() ? 0 : -20,
            marginLeft: isVert() ? -20 : 0,
            width: 16,
            height: 16,
            borderRadius: 4,
            backgroundColor: token().colorBgElevated,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorder,
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 6,
          }}
        >
          {!isEmptyNode(ctx.collapsibleIcon()?.start)
            ? renderNode(ctx.collapsibleIcon()?.start)
            : <Icon name={isVert() ? (ctx.isPanelCollapsed(props.barIndex - 1) ? "down" : "up") : (ctx.isPanelCollapsed(props.barIndex - 1) ? "right" : "left")} size={10} color={token().colorTextSecondary} />}
        </View>
      </If>
      <If when={showCollapseNext() && (hovered() || ctx.isPanelCollapsed(props.barIndex))}>
        <View
          role="button"
          onPress={() => ctx.toggleCollapse(props.barIndex)}
          style={{
            position: "absolute",
            bottom: isVert() ? -14 : undefined,
            top: isVert() ? undefined : "50%",
            right: isVert() ? undefined : -12,
            left: isVert() ? "50%" : undefined,
            marginTop: isVert() ? 0 : 4,
            marginLeft: isVert() ? 4 : 0,
            width: 16,
            height: 16,
            borderRadius: 4,
            backgroundColor: token().colorBgElevated,
            borderWidth: token().lineWidth,
            borderColor: token().colorBorder,
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 6,
          }}
        >
          {!isEmptyNode(ctx.collapsibleIcon()?.end)
            ? renderNode(ctx.collapsibleIcon()?.end)
            : <Icon name={isVert() ? (ctx.isPanelCollapsed(props.barIndex) ? "up" : "down") : (ctx.isPanelCollapsed(props.barIndex) ? "left" : "right")} size={10} color={token().colorTextSecondary} />}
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

  const panelStyle = computed<ViewStyle>(() => {
    const sz = computedSize();
    if (sz === undefined || sz <= 0) {
      if (sz === 0) {
        return {
          flexGrow: 0,
          flexShrink: 0,
          width: isVert() ? "100%" : 0,
          height: isVert() ? 0 : "100%",
          overflow: "hidden",
        };
      }
      return {
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        overflow: "hidden",
      };
    }
    return {
      flexGrow: 0,
      flexShrink: 0,
      width: isVert() ? "100%" : sz,
      height: isVert() ? sz : "100%",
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
        style={mergeStyles(panelStyle(), ctx?.panelStyle(), props.style)}
      >
        {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
      </View>
    </>
  );
}

export const Splitter = Object.assign(SplitterComponent, {
  Panel: SplitterPanel,
});

export default Splitter;
