import { Animated, cleanup, computed, createAnimatedValue, effect, Scroll, signal, View } from "nsh";
import type { JSX, ViewRef, ViewStyle } from "nsh";
import { computeMasonryPlacements, cullVirtualMasonryItems } from "../_components";
import { useBreakpoint, useThrottle } from "../_hooks";
import { motionDuration } from "../_internal";
import { EASE_OUT } from "../_constant/motion";
import { isArray, isFiniteNumber, isNumber } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveResponsiveValue } from "../_utils/responsive";
import { resolveSemantic } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import type { MasonryKey, MasonryItemType, MasonryProps } from "./types";

export type { MasonryKey, MasonrySemanticName, MasonryItemType, MasonrySemanticClassNames, MasonrySemanticStyles, MasonryClassNamesType, MasonryStylesType, MasonryProps } from "./types";

interface FlatPlacedItem<T> {
  item: MasonryItemType<T>;
  index: number;
  column: number;
  left: number | `${number}%`;
  top: number;
  width: number | `${number}%`;
}

function MasonryItemMotion(props: {
  animateEnter: boolean;
  class?: string;
  style?: ViewStyle;
  onLayout: (height: number) => void;
  children: JSX.Element;
}): JSX.Element {
  const { token } = useToken();
  const useMotion = props.animateEnter && token().motion !== false;
  const opacity = createAnimatedValue(useMotion ? 0 : 1);
  const scale = createAnimatedValue(useMotion ? 0.96 : 1);

  if (useMotion) {
    const anim = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 300, easing: EASE_OUT }),
      Animated.timing(scale, { toValue: 1, duration: 300, easing: EASE_OUT }),
    ]);
    anim.start();
    cleanup(() => anim.stop());
  }

  return (
    <View
      class={props.class}
      style={
        useMotion
          ? mergeStyles(props.style, { opacity, transform: [{ scale }] })
          : props.style
      }
      onLayout={(e) => props.onLayout(e.bounds.size.height)}
    >
      {props.children}
    </View>
  );
}

export function Masonry<T = unknown>(props: MasonryProps<T>): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const screens = useBreakpoint();
  const measuredHeights = signal<Record<string, number>>({});
  const containerWidth = signal(0);
  const scrollTop = signal(0);
  const throttledScrollTop = useThrottle((y: number) => scrollTop.set(y), 16, {
    leading: true,
    trailing: true,
  });
  let rootRef: ViewRef | null = null;
  let initialKeysSnapshot: Set<string> | null = null;
  let prevLayoutSig = "";
  let hadContainerWidth = false;

  const columnCount = computed<number>(() => {
    const c = resolveResponsiveValue(props.columns, screens(), 3) ?? 3;
    return Math.max(1, Math.floor(c));
  });

  const gaps = computed<[number, number]>(() => {
    const g = props.gutter;
    const s = screens();
    if (!g) return [0, 0];
    if (isArray(g)) {
      return [
        resolveResponsiveValue(g[0], s, 0) ?? 0,
        resolveResponsiveValue(g[1], s, 0) ?? 0,
      ];
    }
    const h = resolveResponsiveValue(g, s, 0) ?? 0;
    return [h, h];
  });

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const useVirtual = () => Boolean(props.virtual && isNumber(props.height));

  const flatLayout = computed<{
    placements: Array<FlatPlacedItem<T>>;
    totalHeight: number;
    sortInfo: Array<{ key: MasonryKey; column: number }>;
  }>(() => {
    if (useVirtual()) return { placements: [], totalHeight: 0, sortInfo: [] };
    const list = props.items ?? [];
    const count = columnCount();
    const hMap = measuredHeights();
    const [hGap, vGap] = gaps();
    const cW = containerWidth();
    const usePixels = cW > 0;
    const colW = usePixels ? Math.max(0, (cW - hGap * (count - 1)) / count) : 0;

    const colHeights: number[] = Array.from({ length: count }, () => 0);
    const placements: Array<FlatPlacedItem<T>> = [];
    const sortInfo: Array<{ key: MasonryKey; column: number }> = [];

    list.forEach((item, index) => {
      let targetCol = 0;
      if (isFiniteNumber(item.column)) {
        targetCol = clamp(Math.floor(item.column), 0, count - 1);
      } else {
        let minHeight = colHeights[0]!;
        for (let c = 1; c < count; c += 1) {
          if (colHeights[c]! < minHeight) {
            minHeight = colHeights[c]!;
            targetCol = c;
          }
        }
      }
      const keyStr = String(item.key);
      const itemH = item.height ?? hMap[keyStr] ?? 1;
      const top = colHeights[targetCol]!;
      const left: number | `${number}%` = usePixels
        ? targetCol * (colW + hGap)
        : (`${(targetCol / count) * 100}%` as `${number}%`);
      const width: number | `${number}%` = usePixels
        ? colW
        : (`${100 / count}%` as `${number}%`);

      placements.push({ item, index, column: targetCol, left, top, width });
      colHeights[targetCol] = top + itemH + vGap;
      sortInfo.push({ key: item.key, column: targetCol });
    });

    const totalHeight = list.length === 0
      ? 0
      : Math.max(0, ...colHeights.map((h) => (h > 0 ? Math.max(0, h - vGap) : 0)));

    return { placements, totalHeight, sortInfo };
  });

  const virtualPlacements = computed(() => {
    if (!useVirtual()) {
      return { placements: [], totalHeight: 0, sortInfo: [] as Array<{ key: MasonryKey; column: number }> };
    }
    const list = props.items ?? [];
    const hMap = measuredHeights();
    const estH = props.estimatedItemHeight ?? 120;
    return computeMasonryPlacements<MasonryItemType<T>>(list, {
      columns: columnCount(),
      containerWidth: containerWidth(),
      columnGap: gaps()[0],
      rowGap: gaps()[1],
      getItemHeight: (item) => item.height ?? hMap[String(item.key)] ?? estH,
    });
  });

  const virtualVisible = computed(
    () => {
      if (!useVirtual()) return [];
      return cullVirtualMasonryItems(
        virtualPlacements().placements,
        scrollTop(),
        props.height as number,
        props.overscan,
      );
    },
    {
      equals: (a, b) => {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i += 1) {
          if (a[i] !== b[i]) return false;
        }
        return true;
      },
    },
  );

  // Trigger smooth cross-column glide / vertical shift whenever flat placements change after initial measure.
  effect(() => {
    if (useVirtual()) return;
    const layout = flatLayout();
    const cW = containerWidth();
    const sig = `${layout.totalHeight}|` + layout.placements
      .map((p) => `${p.item.key}:${p.column}:${Math.round(isNumber(p.left) ? p.left : 0)}:${Math.round(p.top)}:${Math.round(isNumber(p.width) ? p.width : 0)}`)
      .join(",");

    if (prevLayoutSig && sig !== prevLayoutSig && hadContainerWidth && cW > 0 && token().motion !== false) {
      rootRef?.animateLayout({
        type: "bezier",
        bezier: [0.215, 0.61, 0.355, 1],
        duration: 300,
      });
    }
    prevLayoutSig = sig;
    if (cW > 0) hadContainerWidth = true;
  });

  // Capture initial keys on first render so only dynamically added items animate entrance.
  const isNewItem = (key: MasonryKey): boolean => {
    if (initialKeysSnapshot === null) {
      initialKeysSnapshot = new Set((props.items ?? []).map((it) => String(it.key)));
      return false;
    }
    return !initialKeysSnapshot.has(String(key));
  };

  let lastSortSignature = "";
  effect(() => {
    const cb = props.onLayoutChange;
    if (!cb) return;
    const info = useVirtual() ? virtualPlacements().sortInfo : flatLayout().sortInfo;
    const sig = info.map((s) => `${s.key}:${s.column}`).join(",");
    if (sig !== lastSortSignature) {
      lastSortSignature = sig;
      cb(info);
    }
  });

  const handleItemLayout = (key: MasonryKey, height: number) => {
    const k = String(key);
    if (height <= 0) return;
    const prev = measuredHeights()[k];
    if (prev === undefined || Math.abs(prev - height) > 1) {
      if (props.fresh || prev === undefined || Math.abs(prev - height) > 2) {
        measuredHeights.update((cur) => ({ ...cur, [k]: height }));
      }
    }
  };

  const renderItemBody = (item: MasonryItemType<T>, index: number) => {
    if (item.children !== undefined && item.children !== null) {
      return renderNode(item.children, { color: token().colorText, fontSize: token().fontSize });
    }
    if (props.itemRender) {
      return renderNode(props.itemRender({ ...item, index }), {
        color: token().colorText,
        fontSize: token().fontSize,
      });
    }
    return null;
  };

  if (useVirtual()) {
    return (
      <Scroll
        class={cx(props.rootClass, props.class, sem().classes.root)}
        testID={props.testID}
        onLayout={(e) => {
          const w = Math.round(e.bounds.size.width);
          if (w > 0 && w !== containerWidth()) containerWidth.set(w);
        }}
        onScroll={(e) => throttledScrollTop(e.offset.y)}
        style={mergeStyles(
          {
            width: "100%",
            height: props.height as number,
          },
          sem().styles.root,
          props.style,
        )}
      >
        <View style={{ position: "relative", width: "100%", height: virtualPlacements().totalHeight }}>
          <Each of={virtualVisible()} key={(p) => p.item.key}>
            {(placed) => (
              <View
                class={cx(sem().classes.item, placed().item.class)}
                style={mergeStyles(
                  {
                    position: "absolute",
                    top: placed().top,
                    ...(isRtl() ? { right: placed().left } : { left: placed().left }),
                    width: placed().width > 0 ? placed().width : undefined,
                  },
                  sem().styles.item,
                  placed().item.style,
                )}
                onLayout={(e) => handleItemLayout(placed().item.key, e.bounds.size.height)}
              >
                {() => renderItemBody(placed().item, placed().index)}
              </View>
            )}
          </Each>
        </View>
      </Scroll>
    );
  }

  // Trigger initial snapshot once before rendering items.
  if (initialKeysSnapshot === null) {
    initialKeysSnapshot = new Set((props.items ?? []).map((it) => String(it.key)));
  }

  return (
    <View
      ref={(el) => {
        rootRef = el;
      }}
      class={cx(props.rootClass, props.class, sem().classes.root)}
      testID={props.testID}
      onLayout={(e) => {
        const w = Math.round(e.bounds.size.width);
        if (w > 0 && w !== containerWidth()) containerWidth.set(w);
      }}
      style={mergeStyles(
        {
          position: "relative",
          width: "100%",
          height: flatLayout().totalHeight,
        },
        sem().styles.root,
        props.style,
      )}
    >
      <Each of={flatLayout().placements} key={(p) => p.item.key}>
        {(placed) => {
          const enter = isNewItem(placed().item.key);
          return (
            <MasonryItemMotion
              animateEnter={enter}
              class={cx(sem().classes.item, placed().item.class)}
              style={
                mergeStyles(
                  sem().styles.item,
                  placed().item.style,
                  {
                    position: "absolute",
                    top: placed().top,
                    ...(isRtl() ? { right: placed().left } : { left: placed().left }),
                    width: placed().width,
                    transitionProperty: "all",
                    transitionDuration: motionDuration(token(), 300),
                    transitionTimingFunction: "cubic-bezier(0.215, 0.61, 0.355, 1)",
                  },
                ) as ViewStyle
              }
              onLayout={(h) => handleItemLayout(placed().item.key, h)}
            >
              {() => renderItemBody(placed().item, placed().index)}
            </MasonryItemMotion>
          );
        }}
      </Each>
    </View>
  );
}

export default Masonry;
