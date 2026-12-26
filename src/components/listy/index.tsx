import { computed, List, Scroll, signal, Text, View } from "nsh";
import type { JSX, ListRef, ScrollRef, StyleProp, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useBreakpoint, useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Icon } from "../icon";

export type ScrollAlign = "top" | "bottom" | "auto";
export type ListySemanticName = "root" | "item" | "groupHeader" | "header" | "footer" | "empty";

export interface ListyKeyScrollToConfig {
  key: string | number;
  align?: ScrollAlign;
  offset?: number;
}

export interface ListyGroupScrollToConfig {
  groupKey: string | number;
  align?: ScrollAlign;
  offset?: number;
}

export interface ListyPositionScrollToConfig {
  left?: number;
  top?: number;
}

export type ListyScrollToConfig =
  | number
  | null
  | ListyKeyScrollToConfig
  | ListyPositionScrollToConfig
  | ListyGroupScrollToConfig;

export interface ListyRef {
  scrollTo: (config?: ListyScrollToConfig) => void;
}

export interface ListyGroup<T = any> {
  key: keyof T | ((item: T) => string | number);
  title: (groupKey: string | number, items: T[]) => JSX.Element;
}

export interface ListyGridConfig {
  gutter?: number | [number, number];
  column?: number;
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  xxl?: number;
}

export interface ListyPaginationConfig {
  current?: number;
  defaultCurrent?: number;
  pageSize?: number;
  defaultPageSize?: number;
  total?: number;
  align?: "start" | "center" | "end";
  size?: "small" | "default";
  onChange?: (page: number, pageSize: number) => void;
}

export interface ListyProps<T = any> {
  /** Primary data array (`antdv-next` Listy prop) */
  items?: readonly T[];
  /** Convenience alias for `items` */
  dataSource?: readonly T[];
  /** Primary item renderer (`antdv-next` Listy prop) */
  itemRender?: (item: T, index: number) => JSX.Element;
  /** Convenience alias for `itemRender` */
  renderItem?: (item: T, index: number) => JSX.Element;
  rowKey?: keyof T | ((item: T, index: number) => string | number);
  group?: ListyGroup<T>;
  sticky?: boolean;
  virtual?: boolean;
  height?: number | string;
  estimatedItemSize?: number;
  scrollWidth?: number;
  bordered?: boolean;
  split?: boolean;
  size?: "small" | "default" | "middle" | "medium" | "large";
  rowHoverable?: boolean;
  header?: JSX.Element;
  footer?: JSX.Element;
  loading?: boolean;
  emptyText?: JSX.Element;
  grid?: ListyGridConfig;
  pagination?: false | ListyPaginationConfig;
  onScroll?: (e: { offset: { x: number; y: number } }) => void;
  ref?: ListyRef | ((api: ListyRef) => void);
  classes?: SemanticClassNamesType<ListyProps<T>, ListySemanticName>;
  styles?: SemanticStylesType<ListyProps<T>, ListySemanticName>;
  prefixCls?: string;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

type FlattenedRow<T> =
  | { type: "group"; groupKey: string | number; items: T[]; taggedKey: string }
  | { type: "item"; item: T; index: number; taggedKey: string };

function getRowKey<T>(
  item: T,
  index: number,
  rowKey: ListyProps<T>["rowKey"],
): string {
  if (typeof rowKey === "function") return String(rowKey(item, index));
  if (rowKey !== undefined && item && typeof item === "object") {
    const val = (item as Record<string, unknown>)[rowKey as string];
    if (val !== undefined && val !== null) return String(val);
  }
  if (item && typeof item === "object") {
    const rec = item as Record<string, unknown>;
    if (rec.key !== undefined && rec.key !== null) return String(rec.key);
    if (rec.id !== undefined && rec.id !== null) return String(rec.id);
  }
  return String(index);
}

function getGroupKey<T>(item: T, group: ListyGroup<T>): string | number {
  if (typeof group.key === "function") return group.key(item);
  if (item && typeof item === "object") {
    const val = (item as Record<string, unknown>)[group.key as string];
    if (typeof val === "string" || typeof val === "number") return val;
    if (val !== undefined && val !== null) return String(val);
  }
  return "";
}

function flattenWithGroups<T>(
  data: readonly T[],
  rowKey: ListyProps<T>["rowKey"],
  group: ListyGroup<T> | undefined,
): { rows: FlattenedRow<T>[]; stickyIndices: number[] } {
  if (!group) {
    return {
      rows: data.map((item, index) => ({
        type: "item" as const,
        item,
        index,
        taggedKey: `item:${getRowKey(item, index, rowKey)}`,
      })),
      stickyIndices: [],
    };
  }

  const buckets = new Map<string | number, Array<{ item: T; index: number }>>();
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const gk = getGroupKey(item, group);
    let arr = buckets.get(gk);
    if (!arr) {
      arr = [];
      buckets.set(gk, arr);
    }
    arr.push({ item, index: i });
  }

  const rows: FlattenedRow<T>[] = [];
  const stickyIndices: number[] = [];
  buckets.forEach((entries, gk) => {
    stickyIndices.push(rows.length);
    rows.push({
      type: "group",
      groupKey: gk,
      items: entries.map((e) => e.item),
      taggedKey: `group:${String(gk)}`,
    });
    for (const e of entries) {
      rows.push({
        type: "item",
        item: e.item,
        index: e.index,
        taggedKey: `item:${getRowKey(e.item, e.index, rowKey)}`,
      });
    }
  });
  return { rows, stickyIndices };
}

export function Listy<T = any>(props: ListyProps<T>): JSX.Element {
  const locale = useLocale();
  const { token } = useToken();
  const screens = useBreakpoint();

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const listRef = signal<ListRef | null>(null);
  const scrollRef = signal<ScrollRef | null>(null);

  const rawData = computed<readonly T[]>(() => props.items ?? props.dataSource ?? []);

  const paginationCfg = () =>
    props.pagination && typeof props.pagination === "object" ? props.pagination : undefined;

  const pageSize = () => paginationCfg()?.pageSize ?? paginationCfg()?.defaultPageSize ?? 10;

  const [currentPage, setCurrentPage] = useMergedState<number>(1, {
    value: () => paginationCfg()?.current,
    defaultValue: () => paginationCfg()?.defaultCurrent ?? 1,
    onChange: (page) => paginationCfg()?.onChange?.(page, pageSize()),
  });

  const totalItems = computed(() => paginationCfg()?.total ?? rawData().length);
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems() / Math.max(1, pageSize()))));

  const pagedData = computed<readonly T[]>(() => {
    if (!paginationCfg()) return rawData();
    const data = rawData();
    if (data.length <= pageSize() && paginationCfg()?.total !== undefined) return data;
    const start = (Math.min(currentPage(), totalPages()) - 1) * pageSize();
    return data.slice(start, start + pageSize());
  });

  const flattened = computed(() => flattenWithGroups(pagedData(), props.rowKey, props.group));

  const isBordered = () => Boolean(props.bordered);
  const hasSplit = () => props.split !== false;
  const hoverable = () => props.rowHoverable !== false;

  const pad = computed(() => {
    const s = props.size ?? "default";
    if (s === "small") return { v: 8, h: 16 };
    if (s === "large") return { v: 16, h: 24 };
    return { v: 12, h: 24 };
  });

  const renderItemContent = (item: T, index: number): JSX.Element => {
    const renderer = props.itemRender ?? props.renderItem;
    if (renderer) return renderNode(renderer(item, index), { fontSize: token().fontSize, color: token().colorText });
    return renderNode(String(item ?? ""), { fontSize: token().fontSize, color: token().colorText });
  };

  const gridCols = computed(() => {
    const g = props.grid;
    if (!g) return 1;
    const s = screens();
    if (s.xxl && g.xxl) return g.xxl;
    if (s.xl && g.xl) return g.xl;
    if (s.lg && g.lg) return g.lg;
    if (s.md && g.md) return g.md;
    if (s.sm && g.sm) return g.sm;
    if (s.xs && g.xs) return g.xs;
    return g.column ?? 1;
  });

  const gridGutter = computed<[number, number]>(() => {
    const g = props.grid?.gutter;
    if (Array.isArray(g)) return [g[0] ?? 0, g[1] ?? 0];
    if (typeof g === "number") return [g, g];
    return [0, 0];
  });

  // Expose ListyRef
  const api: ListyRef = {
    scrollTo: (config) => {
      if (config === null || config === undefined) {
        listRef()?.scrollToOffset({ offset: 0, animated: true });
        scrollRef()?.scrollTo({ y: 0, animated: true });
        return;
      }
      if (typeof config === "number") {
        listRef()?.scrollToOffset({ offset: config, animated: true });
        scrollRef()?.scrollTo({ y: config, animated: true });
        return;
      }
      if ("top" in config || "left" in config) {
        listRef()?.scrollTo({ x: config.left, y: config.top, animated: true });
        scrollRef()?.scrollTo({ x: config.left, y: config.top, animated: true });
        return;
      }
      if ("groupKey" in config || "key" in config) {
        const rows = flattened().rows;
        const targetKey =
          "groupKey" in config
            ? `group:${String(config.groupKey)}`
            : `item:${String(config.key)}`;
        const idx = rows.findIndex((r) => r.taggedKey === targetKey);
        if (idx >= 0) {
          const viewPosition = config.align === "bottom" ? 1 : config.align === "auto" ? 0.5 : 0;
          listRef()?.scrollToIndex({
            index: idx,
            animated: true,
            viewPosition,
            viewOffset: config.offset,
          });
        }
      }
    },
  };
  if (typeof props.ref === "function") {
    props.ref(api);
  } else if (props.ref && typeof props.ref === "object") {
    Object.assign(props.ref, api);
  }

  const useVirtual = computed(
    () => !props.grid && typeof props.height === "number" && (props.virtual !== false),
  );

  const renderEmpty = (): JSX.Element => (
    <View
      class={sem().classes.empty}
      style={mergeStyles(
        {
          paddingVertical: 28,
          paddingHorizontal: 16,
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        },
        sem().styles.empty,
      )}
    >
      <Icon name="inbox" size={28} color={token().colorTextQuaternary} />
      {() =>
        renderNode(props.emptyText ?? locale().Table.emptyText, {
          fontSize: token().fontSize,
          color: token().colorTextDescription,
        })
      }
    </View>
  );

  const renderHeader = () => (
    <If when={props.header !== undefined && props.header !== null && props.header !== false}>
      <View
        class={sem().classes.header}
        style={mergeStyles(
          {
            paddingVertical: pad().v,
            paddingHorizontal: pad().h,
            borderBottomWidth: 1,
            borderBottomColor: token().colorBorderSecondary,
          },
          sem().styles.header,
        )}
      >
        {() =>
          renderNode(props.header, {
            fontSize: token().fontSize,
            fontWeight: "600",
            color: token().colorTextHeading,
          })
        }
      </View>
    </If>
  );

  const renderFooter = () => (
    <If when={props.footer !== undefined && props.footer !== null && props.footer !== false}>
      <View
        class={sem().classes.footer}
        style={mergeStyles(
          {
            paddingVertical: pad().v,
            paddingHorizontal: pad().h,
            borderTopWidth: 1,
            borderTopColor: token().colorBorderSecondary,
          },
          sem().styles.footer,
        )}
      >
        {() =>
          renderNode(props.footer, {
            fontSize: token().fontSize,
            color: token().colorTextSecondary,
          })
        }
      </View>
    </If>
  );

  const renderRow = (row: () => FlattenedRow<T>, idx: () => number): JSX.Element => {
    const isGroup = () => row().type === "group";
    if (isGroup()) {
      return (
        <View
          class={sem().classes.groupHeader}
          style={mergeStyles(
            {
              paddingVertical: Math.max(6, pad().v - 4),
              paddingHorizontal: pad().h,
              backgroundColor: token().colorFillAlter,
              borderBottomWidth: hasSplit() ? 1 : 0,
              borderBottomColor: token().colorBorderSecondary,
            },
            sem().styles.groupHeader,
          )}
        >
          {() => {
            const r = row();
            if (r.type !== "group" || !props.group) return null;
            return renderNode(props.group.title(r.groupKey, r.items), {
              fontSize: token().fontSizeSM,
              fontWeight: "600",
              color: token().colorTextSecondary,
            });
          }}
        </View>
      );
    }

    return (
      <View
        class={sem().classes.item}
        hoverStyle={
          hoverable()
            ? { backgroundColor: token().colorFillQuaternary }
            : undefined
        }
        style={mergeStyles(
          {
            paddingVertical: pad().v,
            paddingHorizontal: pad().h,
            borderTopWidth: hasSplit() && idx() > 0 ? 1 : 0,
            borderTopColor: token().colorBorderSecondary,
            backgroundColor: "transparent",
          },
          sem().styles.item,
        )}
      >
        {() => {
          const r = row();
          if (r.type !== "item") return null;
          return renderItemContent(r.item, r.index);
        }}
      </View>
    );
  };

  const renderPagination = () => (
    <If when={Boolean(paginationCfg()) && totalItems() > 0}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent:
            paginationCfg()?.align === "start"
              ? "flex-start"
              : paginationCfg()?.align === "center"
                ? "center"
                : "flex-end",
          gap: 6,
          paddingVertical: 12,
          paddingHorizontal: isBordered() ? pad().h : 0,
          borderTopWidth: isBordered() ? 1 : 0,
          borderTopColor: token().colorBorderSecondary,
        }}
      >
        <Button
          disabled={currentPage() <= 1}
          onPress={() => setCurrentPage(Math.max(1, currentPage() - 1))}
          style={{
            width: 28,
            height: 28,
            borderRadius: token().borderRadiusSM,
            borderWidth: 1,
            borderColor: token().colorBorder,
            alignItems: "center",
            justifyContent: "center",
            opacity: currentPage() <= 1 ? 0.4 : 1,
            cursor: currentPage() <= 1 ? "not-allowed" : "pointer",
          }}
        >
          <Icon name="left" size={12} color={token().colorText} />
        </Button>
        <Text
          style={{
            fontSize: token().fontSizeSM,
            color: token().colorText,
            paddingHorizontal: 8,
          }}
        >
          {`${Math.min(currentPage(), totalPages())} / ${totalPages()}`}
        </Text>
        <Button
          disabled={currentPage() >= totalPages()}
          onPress={() => setCurrentPage(Math.min(totalPages(), currentPage() + 1))}
          style={{
            width: 28,
            height: 28,
            borderRadius: token().borderRadiusSM,
            borderWidth: 1,
            borderColor: token().colorBorder,
            alignItems: "center",
            justifyContent: "center",
            opacity: currentPage() >= totalPages() ? 0.4 : 1,
            cursor: currentPage() >= totalPages() ? "not-allowed" : "pointer",
          }}
        >
          <Icon name="right" size={12} color={token().colorText} />
        </Button>
      </View>
    </If>
  );

  return (
    <View
      class={cx(props.rootClass, props.class, sem().classes.root)}
      style={mergeStyles(
        {
          position: "relative",
          width: "100%",
          backgroundColor: token().colorBgContainer,
          borderWidth: isBordered() ? 1 : 0,
          borderColor: token().colorBorder,
          borderRadius: isBordered() ? token().borderRadiusLG : 0,
          overflow: isBordered() ? "hidden" : "visible",
        },
        sem().styles.root,
        props.style,
      )}
    >
      {/* Virtualized NSH <List> when fixed numeric height is supplied */}
      <If when={useVirtual()}>
        <List<FlattenedRow<T>>
          ref={(el) => listRef.set(el)}
          each={flattened().rows}
          keyExtractor={(r) => r.taggedKey}
          estimatedItemSize={props.estimatedItemSize ?? (props.size === "small" ? 38 : props.size === "large" ? 56 : 46)}
          stickyHeaderIndices={props.sticky && props.group ? flattened().stickyIndices : undefined}
          header={props.header ? renderHeader : undefined}
          footer={props.footer ? renderFooter : undefined}
          empty={renderEmpty}
          onScroll={props.onScroll ? (e) => props.onScroll?.({ offset: e.offset }) : undefined}
          style={{
            height: props.height as number,
            width: "100%",
          }}
        >
          {renderRow}
        </List>
      </If>

      {/* Standard flow / grid rendering */}
      <If when={!useVirtual()}>
        {renderHeader}

        <If when={pagedData().length === 0}>{renderEmpty}</If>

        <If when={pagedData().length > 0 && Boolean(props.grid)}>
          <Scroll
            ref={(el) => scrollRef.set(el)}
            onScroll={props.onScroll ? (e) => props.onScroll?.({ offset: e.offset }) : undefined}
            style={{
              height: typeof props.height === "number" ? props.height : undefined,
              padding: isBordered() ? pad().h : 0,
            }}
          >
            <View
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${Math.max(1, gridCols())}, 1fr)`,
                rowGap: gridGutter()[1],
                columnGap: gridGutter()[0],
              }}
            >
              <Each of={pagedData()}>
                {(item, idx) => (
                  <View
                    class={sem().classes.item}
                    style={mergeStyles({ minWidth: 0 }, sem().styles.item)}
                  >
                    {() => renderItemContent(item(), idx())}
                  </View>
                )}
              </Each>
            </View>
          </Scroll>
        </If>

        <If when={pagedData().length > 0 && !props.grid}>
          <View style={{ width: "100%" }}>
            <Each of={flattened().rows}>
              {(row, idx) => renderRow(row, idx)}
            </Each>
          </View>
        </If>

        {renderFooter}
      </If>

      {renderPagination}

      {/* Loading overlay */}
      <If when={Boolean(props.loading)}>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: token().isDark ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.65)",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 4,
          }}
        >
          <Icon name="loading" size={24} color={token().colorPrimary} spin />
        </View>
      </If>
    </View>
  );
}

export default Listy;
