import { computed, List, Scroll, signal, View } from "nsh";
import type { JSX, ListRef, ScrollRef, StyleProp, ViewStyle } from "nsh";
import { useThrottle } from "../../_hooks";
import { isFunc, isObject } from "../../_utils/is";
import {
  buildVariableOffsets,
  computeFixedVirtualRange,
  computeVariableRangeFromOffsets,
} from "./math";

const EMPTY_OFFSETS: number[] = [];

export type VirtualListMode = "window" | "native";

export interface VirtualListRef {
  scrollTo: (options: { x?: number; y?: number; animated?: boolean }) => void;
  scrollToOffset: (options: { offset: number; animated?: boolean }) => void;
  scrollToIndex: (options: {
    index: number;
    animated?: boolean;
    viewPosition?: number;
    viewOffset?: number;
  }) => void;
  scrollToEnd: (options?: { animated?: boolean }) => void;
}

export interface VirtualListProps<T> {
  /** Data array to virtualize */
  items: readonly T[];
  /** Unique key extractor for each item */
  keyExtractor: (item: T, index: number) => string | number;
  /** Row renderer (receives reactive item & index accessors matching NSH `<List>`) */
  children: (item: () => T, index: () => number) => JSX.Element;
  /**
   * `"window"` uses `<Scroll>` + spacer slicing (works inside Popups, maxHeight containers, and variable heights).
   * `"native"` delegates to NSH's recycling `<List>` (supports `stickyHeaderIndices`, `onRefresh`, `onLoadMore`).
   * Default: `"window"`.
   */
  mode?: VirtualListMode;
  /** Fixed container height */
  height?: number;
  /** Maximum container height (useful for dropdowns like Select) */
  maxHeight?: number;
  /** Estimated uniform row height in pixels (default `40`) */
  estimatedItemSize?: number;
  /** Exact per-item height getter (enables O(log N) prefix-sum binary search in `"window"` mode) */
  getItemSize?: (item: T, index: number) => number;
  /** Measure actual rendered row heights via `onLayout` in `"window"` mode */
  dynamicSize?: boolean;
  /** Extra rows rendered above and below the viewport in `"window"` mode (default `6`) */
  overscan?: number;
  /** Optional header element */
  header?: () => JSX.Element;
  /** Optional footer element */
  footer?: () => JSX.Element;
  /** Optional empty element */
  empty?: () => JSX.Element;
  /** Sticky header indices (supported in `"native"` mode) */
  stickyHeaderIndices?: number[];
  /** Pull-to-refresh / infinite load (supported in `"native"` mode) */
  refreshing?: boolean;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  loadMoreThreshold?: number;
  /** Scroll callback */
  onScroll?: (e: { offset: { x: number; y: number } }) => void;
  /** Optional ref callback exposing `VirtualListRef` */
  ref?: VirtualListRef | ((api: VirtualListRef) => void);
  /** Outer scroll container style */
  style?: StyleProp<ViewStyle>;
  /** Inner content container style */
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Reusable internal virtualized list supporting both JS windowed `<Scroll>` slicing
 * (for popups, dynamic heights, and maxHeight containers) and NSH's native recycling `<List>`.
 */
export function VirtualList<T>(props: VirtualListProps<T>): JSX.Element {
  const scrollRef = signal<ScrollRef | null>(null);
  const nativeRef = signal<ListRef | null>(null);
  const scrollOffset = signal(0);
  const throttledScrollOffset = useThrottle((y: number) => {
    scrollOffset.set(y);
  }, 16, { leading: true, trailing: true });
  const viewportHeight = signal(0);
  const measuredHeights = signal<Record<string, number>>({});

  const mode = () => props.mode ?? "window";
  const estSize = () => Math.max(1, props.estimatedItemSize ?? 40);
  const overscan = () => Math.max(0, props.overscan ?? 6);
  const fallbackViewport = () => props.height ?? props.maxHeight ?? 320;
  const effectiveViewport = () => (viewportHeight() > 0 ? viewportHeight() : fallbackViewport());

  const hasVariableSizes = () => Boolean(props.getItemSize || props.dynamicSize);

  const variableOffsets = computed<number[]>(() => {
    const list = props.items;
    if (list.length === 0 || !hasVariableSizes()) return EMPTY_OFFSETS;
    const hMap = measuredHeights();
    return buildVariableOffsets(list.length, (i) => {
      if (props.getItemSize) return props.getItemSize(list[i], i);
      const key = String(props.keyExtractor(list[i], i));
      return hMap[key] ?? estSize();
    });
  });

  const windowRange = computed(
    () => {
      const list = props.items;
      const count = list.length;
      if (count === 0) {
        return { startIndex: 0, endIndex: 0, topSpacer: 0, bottomSpacer: 0, totalSize: 0, offsets: EMPTY_OFFSETS };
      }
      if (!hasVariableSizes()) {
        const r = computeFixedVirtualRange(count, estSize(), scrollOffset(), effectiveViewport(), overscan());
        return { ...r, offsets: EMPTY_OFFSETS };
      }
      return computeVariableRangeFromOffsets(
        variableOffsets(),
        scrollOffset(),
        effectiveViewport(),
        overscan(),
      );
    },
    {
      equals: (a, b) =>
        a.startIndex === b.startIndex &&
        a.endIndex === b.endIndex &&
        a.topSpacer === b.topSpacer &&
        a.bottomSpacer === b.bottomSpacer &&
        a.totalSize === b.totalSize &&
        (a.offsets === b.offsets || (a.offsets.length === 0 && b.offsets.length === 0)),
    },
  );

  const visibleEntries = computed(() => {
    const list = props.items;
    const { startIndex, endIndex } = windowRange();
    const out: Array<{ item: T; index: number; key: string | number }> = [];
    for (let i = startIndex; i < endIndex; i += 1) {
      out.push({ item: list[i], index: i, key: props.keyExtractor(list[i], i) });
    }
    return out;
  });

  const getOffsetForIndex = (index: number): { top: number; size: number } => {
    const list = props.items;
    const clamped = Math.max(0, Math.min(Math.max(0, list.length - 1), index));
    if (!hasVariableSizes()) {
      return { top: clamped * estSize(), size: estSize() };
    }
    const r = windowRange();
    if (r.offsets.length > clamped + 1) {
      return { top: r.offsets[clamped], size: r.offsets[clamped + 1] - r.offsets[clamped] };
    }
    return { top: clamped * estSize(), size: estSize() };
  };

  const api: VirtualListRef = {
    scrollTo: (options) => {
      if (mode() === "native") {
        nativeRef()?.scrollTo(options);
      } else {
        scrollRef()?.scrollTo(options);
        if (options.y !== undefined) scrollOffset.set(Math.max(0, options.y));
      }
    },
    scrollToOffset: (options) => {
      if (mode() === "native") {
        nativeRef()?.scrollToOffset(options);
      } else {
        scrollRef()?.scrollTo({ y: Math.max(0, options.offset), animated: options.animated });
        scrollOffset.set(Math.max(0, options.offset));
      }
    },
    scrollToIndex: (options) => {
      if (mode() === "native") {
        nativeRef()?.scrollToIndex(options);
      } else {
        const { top, size } = getOffsetForIndex(options.index);
        const vp = effectiveViewport();
        const pos = options.viewPosition ?? 0;
        const targetY = Math.max(0, top - pos * (vp - size) + (options.viewOffset ?? 0));
        scrollRef()?.scrollTo({ y: targetY, animated: options.animated });
        scrollOffset.set(targetY);
      }
    },
    scrollToEnd: (options) => {
      if (mode() === "native") {
        nativeRef()?.scrollToEnd(options);
      } else {
        scrollRef()?.scrollToEnd(options);
      }
    },
  };

  if (isFunc(props.ref)) {
    props.ref(api);
  } else if (isObject(props.ref)) {
    Object.assign(props.ref, api);
  }

  if (mode() === "native") {
    return (
      <List<T>
        ref={(el) => nativeRef.set(el)}
        each={props.items}
        keyExtractor={(item, index) => String(props.keyExtractor(item, index))}
        estimatedItemSize={estSize()}
        stickyHeaderIndices={props.stickyHeaderIndices}
        refreshing={props.refreshing}
        onRefresh={props.onRefresh}
        onLoadMore={props.onLoadMore}
        loadMoreThreshold={props.loadMoreThreshold}
        header={props.header}
        footer={props.footer}
        empty={props.empty}
        onScroll={props.onScroll ? (e) => props.onScroll?.({ offset: e.offset }) : undefined}
        style={[
          props.height !== undefined ? { height: props.height } : undefined,
          props.maxHeight !== undefined ? { maxHeight: props.maxHeight } : undefined,
          { width: "100%" },
          props.style,
        ]}
      >
        {props.children}
      </List>
    );
  }

  return (
    <Scroll
      ref={(el) => scrollRef.set(el)}
      onLayout={(e) => {
        const h = Math.round(e.bounds.size.height);
        if (h > 0 && h !== viewportHeight()) viewportHeight.set(h);
      }}
      onScroll={(e) => {
        throttledScrollOffset(e.offset.y);
        props.onScroll?.({ offset: e.offset });
      }}
      style={[
        props.height !== undefined ? { height: props.height } : undefined,
        props.maxHeight !== undefined ? { maxHeight: props.maxHeight } : undefined,
        { width: "100%" },
        props.style,
      ]}
      contentStyle={props.contentStyle}
    >
      <If when={Boolean(props.header)}>{() => props.header?.()}</If>

      <If
        when={props.items.length > 0}
        else={props.empty ? props.empty() : null}
      >
        <View style={{ width: "100%" }}>
          <If when={windowRange().topSpacer > 0}>
            <View style={{ height: windowRange().topSpacer }} />
          </If>
          <Each of={visibleEntries()} key={(entry) => entry.key}>
            {(entry) => (
              <View
                onLayout={
                  props.dynamicSize
                    ? (e) => {
                        const h = Math.round(e.bounds.size.height);
                        const k = String(entry().key);
                        if (h > 0 && measuredHeights()[k] !== h) {
                          measuredHeights.update((prev) => ({ ...prev, [k]: h }));
                        }
                      }
                    : undefined
                }
              >
                {props.children(
                  () => entry().item,
                  () => entry().index,
                )}
              </View>
            )}
          </Each>
          <If when={windowRange().bottomSpacer > 0}>
            <View style={{ height: windowRange().bottomSpacer }} />
          </If>
        </View>
      </If>

      <If when={Boolean(props.footer)}>{() => props.footer?.()}</If>
    </Scroll>
  );
}

export default VirtualList;
