import { computed, effect, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useBreakpoint } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveResponsiveValue, type Breakpoint } from "../_utils/responsive";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { clamp, cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import type { Gutter } from "../grid";

export type MasonryKey = string | number;
export type MasonrySemanticName = "root" | "item";

export interface MasonryItemType<T = unknown> {
  key: MasonryKey;
  column?: number;
  height?: number;
  children?: JSX.Element;
  data: T;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export interface MasonrySemanticClassNames {
  root?: string;
  item?: string;
}

export interface MasonrySemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
}

export type MasonryClassNamesType<T = unknown> = SemanticClassNamesType<MasonryProps<T>, MasonrySemanticName>;
export type MasonryStylesType<T = unknown> = SemanticStylesType<MasonryProps<T>, MasonrySemanticName, ViewStyle>;

export interface MasonryProps<T = unknown> {
  gutter?: Gutter | [Gutter, Gutter];
  items?: MasonryItemType<T>[];
  itemRender?: (itemInfo: MasonryItemType<T> & { index: number }) => JSX.Element;
  columns?: number | Partial<Record<Breakpoint, number>>;
  fresh?: boolean;
  classes?: MasonryClassNamesType<T>;
  styles?: MasonryStylesType<T>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onLayoutChange?: (sortInfo: Array<{ key: MasonryKey; column: number }>) => void;
}

interface PlacedMasonryItem<T> {
  item: MasonryItemType<T>;
  index: number;
  column: number;
}

export function Masonry<T = unknown>(props: MasonryProps<T>): JSX.Element {
  const { token } = useToken();
  const screens = useBreakpoint();
  const measuredHeights = signal<Record<string, number>>({});

  const columnCount = computed<number>(() => {
    const c = resolveResponsiveValue(props.columns, screens(), 3) ?? 3;
    return Math.max(1, Math.floor(c));
  });

  const gaps = computed<[number, number]>(() => {
    const g = props.gutter;
    const s = screens();
    if (!g) return [0, 0];
    if (Array.isArray(g)) {
      return [
        resolveResponsiveValue(g[0], s, 0) ?? 0,
        resolveResponsiveValue(g[1], s, 0) ?? 0,
      ];
    }
    const h = resolveResponsiveValue(g, s, 0) ?? 0;
    return [h, h];
  });

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const distributed = computed<{
    columns: Array<Array<PlacedMasonryItem<T>>>;
    sortInfo: Array<{ key: MasonryKey; column: number }>;
  }>(() => {
    const list = props.items ?? [];
    const count = columnCount();
    const hMap = measuredHeights();
    const vGap = gaps()[1];

    const colItems: Array<Array<PlacedMasonryItem<T>>> = Array.from({ length: count }, () => []);
    const colHeights: number[] = Array.from({ length: count }, () => 0);
    const sortInfo: Array<{ key: MasonryKey; column: number }> = [];

    list.forEach((item, index) => {
      let targetCol = 0;
      if (item.column !== undefined && Number.isFinite(item.column)) {
        targetCol = clamp(Math.floor(item.column), 0, count - 1);
      } else {
        let minHeight = colHeights[0];
        for (let c = 1; c < count; c += 1) {
          if (colHeights[c] < minHeight) {
            minHeight = colHeights[c];
            targetCol = c;
          }
        }
      }
      const keyStr = String(item.key);
      const itemH = item.height ?? hMap[keyStr] ?? 1;
      colItems[targetCol].push({ item, index, column: targetCol });
      colHeights[targetCol] += itemH + vGap;
      sortInfo.push({ key: item.key, column: targetCol });
    });

    return { columns: colItems, sortInfo };
  });

  let lastSortSignature = "";
  effect(() => {
    const cb = props.onLayoutChange;
    if (!cb) return;
    const info = distributed().sortInfo;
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
    if (prev !== undefined && !props.fresh) return;
    if (prev === undefined || Math.abs(prev - height) > 1) {
      measuredHeights.update((cur) => ({ ...cur, [k]: height }));
    }
  };

  return (
    <View
      class={cx(props.rootClass, props.class, sem().classes.root)}
      testID={props.testID}
      style={mergeStyles(
        {
          display: "flex",
          flexDirection: "row",
          alignItems: "flex-start",
          columnGap: gaps()[0],
          width: "100%",
        },
        sem().styles.root,
        props.style,
      )}
    >
      <Each of={distributed().columns}>
        {(colList) => (
          <View
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: "column",
              rowGap: gaps()[1],
            }}
          >
            <Each of={colList()}>
              {(entry) => {
                const renderItemContent = () => {
                  const info = entry();
                  if (props.itemRender) {
                    return renderNode(
                      props.itemRender({ ...info.item, index: info.index }),
                      { color: token().colorText, fontSize: token().fontSize },
                    );
                  }
                  return renderNode(
                    info.item.children,
                    { color: token().colorText, fontSize: token().fontSize },
                  );
                };
                return (
                  <View
                    class={cx(sem().classes.item, entry().item.class)}
                    style={mergeStyles(
                      { width: "100%" },
                      sem().styles.item,
                      entry().item.style,
                    )}
                    onLayout={(e) => handleItemLayout(entry().item.key, e.bounds.size.height)}
                  >
                    {renderItemContent()}
                  </View>
                );
              }}
            </Each>
          </View>
        )}
      </Each>
    </View>
  );
}

export default Masonry;
