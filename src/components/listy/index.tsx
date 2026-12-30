import { computed, Scroll, signal, View } from "nsh";
import type { JSX, ScrollRef } from "nsh";
import { VirtualList, type VirtualListRef } from "../_components";
import { useBreakpoint, useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { useToken } from "../../theme";
import { useLocale } from "../config-provider";
import { Inbox, Loading } from "../_icons";
import { Pagination } from "../pagination";
import type { ListyRef, ListyGroup, ListyProps } from "./types";

export type { ScrollAlign, ListySemanticName, ListyKeyScrollToConfig, ListyGroupScrollToConfig, ListyPositionScrollToConfig, ListyScrollToConfig, ListyRef, ListyGroup, ListyGridConfig, ListyPaginationConfig, ListyProps } from "./types";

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

  const listRef = signal<VirtualListRef | null>(null);
  const scrollRef = signal<ScrollRef | null>(null);

  const rawData = computed<readonly T[]>(() => props.items ?? props.dataSource ?? []);

  const paginationCfg = () =>
    props.pagination && typeof props.pagination === "object" ? props.pagination : undefined;

  const [pageSize, setPageSize] = useMergedState<number>(10, {
    value: () => paginationCfg()?.pageSize,
    defaultValue: () => paginationCfg()?.defaultPageSize ?? 10,
  });

  const [currentPage, setCurrentPage] = useMergedState<number>(1, {
    value: () => paginationCfg()?.current,
    defaultValue: () => paginationCfg()?.defaultCurrent ?? 1,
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
    if (s === "small") return { v: 8, h: 12 };
    if (s === "large") return { v: 16, h: 24 };
    return { v: 12, h: 16 };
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

  const resolvedHeight = computed(() => parseSize(props.height));
  const useVirtual = computed(
    () => !props.grid && typeof resolvedHeight() === "number" && (props.virtual !== false),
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
      <Inbox size={28} color={token().colorTextQuaternary} />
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
              paddingVertical: 8,
              paddingHorizontal: pad().h,
              backgroundColor: token().colorFillAlter,
              borderBottomWidth: hasSplit() ? 1 : 0,
              borderBottomColor: token().colorSplit,
            },
            sem().styles.groupHeader,
          )}
        >
          {() => {
            const r = row();
            if (r.type !== "group" || !props.group) return null;
            return renderNode(props.group.title(r.groupKey, r.items), {
              fontSize: token().fontSize,
              fontWeight: "600",
              color: token().colorTextDescription,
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
            ? { backgroundColor: token().controlItemBgHover }
            : undefined
        }
        style={mergeStyles(
          {
            paddingVertical: pad().v,
            paddingHorizontal: pad().h,
            borderTopWidth: hasSplit() && idx() > 0 && flattened().rows[idx() - 1]?.type !== "group" ? 1 : 0,
            borderTopColor: token().colorSplit,
            backgroundColor: "transparent",
            transitionProperty: "background-color",
            transitionDuration: token().motion === false ? 0 : 200,
            transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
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
          paddingVertical: 12,
          paddingHorizontal: isBordered() ? pad().h : 0,
          borderTopWidth: isBordered() ? 1 : 0,
          borderTopColor: token().colorBorderSecondary,
        }}
      >
        <Pagination
          size={paginationCfg()?.size ?? "small"}
          align={paginationCfg()?.align}
          current={Math.min(currentPage(), totalPages())}
          pageSize={pageSize()}
          pageSizeOptions={paginationCfg()?.pageSizeOptions}
          total={totalItems()}
          simple={paginationCfg()?.simple}
          showSizeChanger={paginationCfg()?.showSizeChanger}
          showQuickJumper={paginationCfg()?.showQuickJumper}
          showTotal={paginationCfg()?.showTotal}
          hideOnSinglePage={paginationCfg()?.hideOnSinglePage}
          disabled={paginationCfg()?.disabled}
          onChange={(page, nextSize) => {
            const effSize = nextSize ?? pageSize();
            if (nextSize !== undefined && nextSize !== pageSize()) {
              setPageSize(nextSize);
            }
            setCurrentPage(page);
            paginationCfg()?.onChange?.(page, effSize);
          }}
        />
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
      {/* Virtualized via shared internal VirtualList (native recycling mode) */}
      <If when={useVirtual()}>
        <VirtualList<FlattenedRow<T>>
          mode="native"
          ref={(el) => listRef.set(el)}
          items={flattened().rows}
          keyExtractor={(r) => r.taggedKey}
          estimatedItemSize={props.estimatedItemSize ?? (props.size === "small" ? 38 : props.size === "large" ? 56 : 46)}
          stickyHeaderIndices={props.sticky && props.group ? flattened().stickyIndices : undefined}
          header={props.header ? renderHeader : undefined}
          footer={props.footer ? renderFooter : undefined}
          empty={renderEmpty}
          onScroll={props.onScroll ? (e) => props.onScroll?.({ offset: e.offset }) : undefined}
          height={resolvedHeight() as number}
        >
          {renderRow}
        </VirtualList>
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
              height: resolvedHeight(),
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
          <If
            when={resolvedHeight() !== undefined}
            else={
              <View style={{ width: "100%" }}>
                <Each of={flattened().rows}>
                  {(row, idx) => renderRow(row, idx)}
                </Each>
              </View>
            }
          >
            <Scroll
              ref={(el) => scrollRef.set(el)}
              style={{
                width: "100%",
                height: resolvedHeight(),
              }}
              onScroll={props.onScroll ? (e) => props.onScroll?.({ offset: e.offset }) : undefined}
            >
              <Each of={flattened().rows}>
                {(row, idx) => renderRow(row, idx)}
              </Each>
            </Scroll>
          </If>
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
          <Loading size={24} color={token().colorPrimary} spin />
        </View>
      </If>
    </View>
  );
}

export default Listy;
