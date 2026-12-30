import { cleanup, computed, Scroll, signal, untracked, View } from "nsh";
import type { JSX, ScrollRef, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useBreakpoint, useMergedState, useThrottle } from "../_hooks";
import { renderNode } from "../_utils/render";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, useLocale } from "../config-provider";
import { Pagination } from "../pagination";
import { Spin, type SpinProps } from "../spin";
import { useToken } from "../../theme";
import type { Locale } from "../../locale";
import {
  SummaryContext,
  TableColumn,
  TableColumnContext,
  TableColumnGroup,
  TableSummary,
  TableSummaryCell,
  TableSummaryRow,
  type TableColumnCollector,
  type TableSummaryProps,
} from "./summary";
import { TableBody, type TableDisplayEntry } from "./TableBody";
import { TableHeader } from "./TableHeader";
import {
  EXPAND_COLUMN,
  SELECTION_ALL,
  SELECTION_COLUMN,
  SELECTION_INVERT,
  SELECTION_NONE,
  type ColumnType,
  type FilterValue,
  type Key,
  type SorterResult,
  type SortOrder,
  type TablePaginationConfig,
  type TableProps,
} from "./types";
import {
  buildColumnsLayout,
  collectAllRowKeys,
  collectDescendantKeys,
  flattenAllRecords,
  getEstimatedTotalWidth,
  getRowKeyValue,
  isSpecialExpand,
  parseColWidth,
  resolveHeaderRowSpans,
  resolveTableSemantic,
  resolveTableTokens,
  resolveVisibleColumns,
  type HeaderCell,
  type InternalLeaf,
} from "./utils";

export * from "./types";
export {
  TableColumn,
  TableColumnGroup,
  TableSummary,
  TableSummaryRow,
  TableSummaryCell,
  type TableSummaryProps,
};

interface ActiveSorterEntry<T> {
  col: ColumnType<T>;
  colKey: string;
  order: "ascend" | "descend";
  multiple?: number;
}

function TableComponent<RecordType extends Record<string, unknown> = Record<string, unknown>>(
  props: TableProps<RecordType>,
): JSX.Element {
  const { token, theme: themeConfig } = useToken();
  const cfg = useConfig();
  const globalLocale = useLocale();
  const screens = useBreakpoint();

  const tableTokens = computed(() => resolveTableTokens(token(), themeConfig()));
  const tableLocale = computed<Locale["Table"]>(
    () => ({ ...globalLocale().Table, ...(props.locale ?? {}) }) as Locale["Table"],
  );
  const semantic = computed(() => resolveTableSemantic(props));
  const prefixCls = () => cfg.getPrefixCls("table");

  const tableSize = () => normalizeSize(props.size ?? cfg.componentSize() ?? "large");
  const bordered = () => Boolean(props.bordered);
  const showHeader = () => props.showHeader !== false;
  const rowHoverable = () => props.rowHoverable !== false;

  const spinProps = (): SpinProps | null => {
    if (!props.loading) return null;
    if (typeof props.loading === "object") return props.loading;
    return { spinning: true };
  };
  const isLoading = () => {
    const sp = spinProps();
    if (!sp) return false;
    return sp.spinning !== false;
  };

  const cellFontSize = (): number => {
    const tt = tableTokens();
    const s = tableSize();
    if (s === "small") return tt.cellFontSizeSM;
    if (s === "middle") return tt.cellFontSizeMD;
    return tt.cellFontSize;
  };

  const cellPad = (): ViewStyle => {
    const tt = tableTokens();
    const s = tableSize();
    if (s === "small") return { paddingVertical: tt.cellPaddingBlockSM, paddingHorizontal: tt.cellPaddingInlineSM };
    if (s === "middle") return { paddingVertical: tt.cellPaddingBlockMD, paddingHorizontal: tt.cellPaddingInlineMD };
    return { paddingVertical: tt.cellPaddingBlock, paddingHorizontal: tt.cellPaddingInline };
  };

  const estimatedRowHeight = (): number => {
    const s = tableSize();
    if (s === "small") return 39;
    if (s === "middle") return 47;
    return 55;
  };

  const getRowKey = (record: RecordType, index: number): Key =>
    getRowKeyValue(record, index, props.rowKey);

  // Interactive UI states
  const innerSorts = signal<Array<{ colKey: string; order: "ascend" | "descend" }>>([]);
  const hasUserSorted = signal(false);
  const innerFilters = signal<Record<string, FilterValue | null>>({});
  const openFilterCol = signal<string | null>(null);
  const selectionMenuOpen = signal(false);
  const selectionAnchorRef = signal<ViewRef | null>(null);
  const colWidthOverrides = signal<Record<string, number>>({});
  const measuredColWidths = new Map<string, number>();

  // Scroll states for fixed column shadows + virtual scrolling
  const scrollX = signal(0);
  const scrollY = signal(0);
  const throttledScrollX = useThrottle((x: number) => {
    scrollX.set(x);
    props.onScroll?.({ offset: { x, y: scrollY() } });
  }, 16, { leading: true, trailing: true });
  const throttledScrollY = useThrottle((y: number) => {
    scrollY.set(y);
    props.onScroll?.({ offset: { x: scrollX(), y } });
  }, 16, { leading: true, trailing: true });
  const hViewportW = signal(0);
  const hContentW = signal(0);
  const vViewportH = signal(0);
  const rowHeights = signal<Record<number, number>>({});
  const summaryFixed = signal<boolean | "top" | "bottom" | undefined>(undefined);
  let bodyScrollRef: ScrollRef | null = null;

  // Record cache for preserveSelectedRowKeys (cleared on unmount)
  const recordCache = new Map<Key, RecordType>();
  cleanup(() => {
    recordCache.clear();
    measuredColWidths.clear();
  });

  const childCols = signal<ColumnType<RecordType>[]>([]);
  const colCollector: TableColumnCollector = {
    register: (col) => {
      childCols.update((prev) => [...prev, col as unknown as ColumnType<RecordType>]);
      return () => {
        childCols.update((prev) => prev.filter((item) => item !== (col as unknown as ColumnType<RecordType>)));
      };
    },
  };
  const data = () => props.dataSource ?? [];
  const rawCols = () => (props.columns !== undefined ? props.columns : childCols());

  // Selected row keys (declared before allFlattened so cache pruning tracks controlled & uncontrolled selection)
  const [selectedRowKeys, setSelectedRowKeys] = useMergedState<Key[]>([], {
    value: () => props.rowSelection?.selectedRowKeys,
    defaultValue: () => props.rowSelection?.defaultSelectedRowKeys,
  });
  const selectedKeySet = computed(() => new Set(selectedRowKeys()));

  const childrenColName = () => props.expandable?.childrenColumnName ?? "children";
  const allFlattened = computed(() => {
    const flat = flattenAllRecords(data(), childrenColName(), props.rowKey);
    if (!props.rowSelection?.preserveSelectedRowKeys) {
      recordCache.clear();
      const validKeys = new Set<Key>();
      for (const item of flat) validKeys.add(item.key);
      const curSel = untracked(() => selectedRowKeys());
      if (props.rowSelection && props.rowSelection.selectedRowKeys === undefined && curSel.some((k) => !validKeys.has(k))) {
        queueMicrotask(() => setSelectedRowKeys(curSel.filter((k) => validKeys.has(k))));
      }
    } else {
      // Prune stale cached records that are neither on screen nor currently selected
      const currentKeys = new Set<Key>();
      for (const item of flat) currentKeys.add(item.key);
      const selected = untracked(() => selectedKeySet());
      for (const k of recordCache.keys()) {
        if (!currentKeys.has(k) && !selected.has(k)) {
          recordCache.delete(k);
        }
      }
    }
    for (const item of flat) {
      recordCache.set(item.key, item.record);
    }
    return flat;
  });
  const flattenedByKey = computed(() => {
    const flat = allFlattened();
    const map = new Map<Key, (typeof flat)[number]>();
    for (const item of flat) map.set(item.key, item);
    return map;
  });
  const recordByKey = computed(() => {
    const map = new Map<Key, RecordType>();
    for (const item of allFlattened()) map.set(item.key, item.record);
    return map;
  });
  const hasTreeChildren = computed(() =>
    data().some((r) => Array.isArray(r[childrenColName()]) && (r[childrenColName()] as unknown[]).length > 0),
  );
  const hasExplicitExpandCol = () => rawCols().some(isSpecialExpand);
  const hasExpandCol = () => {
    if (hasExplicitExpandCol()) return true;
    if (props.expandable?.showExpandColumn === false) return false;
    return Boolean(props.expandable?.expandedRowRender);
  };
  const hasSelection = () => Boolean(props.rowSelection);

  const visibleCols = computed(() => resolveVisibleColumns(rawCols(), screens()));

  const layout = computed(() => {
    const tt = tableTokens();
    const selW =
      parseColWidth(props.rowSelection?.columnWidth) ??
      (props.rowSelection?.selections ? Math.max(tt.selectionColumnWidth, 48) : Math.max(tt.selectionColumnWidth, 36));
    const expW = parseColWidth(props.expandable?.columnWidth) ?? 40;
    const base = buildColumnsLayout<RecordType>(visibleCols(), {
      hasSelection: hasSelection(),
      hasExpandCol: hasExpandCol(),
      selWidth: selW,
      expWidth: expW,
      selFixed: props.rowSelection?.fixed,
      expFixed: props.expandable?.fixed,
      defaultLeafWidth: 120,
    });

    const overrides = colWidthOverrides();
    if (Object.keys(overrides).length > 0) {
      for (const leaf of base.leaves) {
        if (leaf.kind === "data" && overrides[leaf.colKey] !== undefined) {
          leaf.width = overrides[leaf.colKey];
        }
      }
    }
    return base;
  });

  // Expanded row keys (recursive for defaultExpandAllRows)
  const [expandedRowKeys, setExpandedRowKeys] = useMergedState<Key[]>(
    () => {
      if (props.expandable?.defaultExpandAllRows) {
        return collectAllRowKeys(data(), childrenColName(), props.rowKey, (r) => {
          const kids = r[childrenColName()];
          if (Array.isArray(kids) && kids.length > 0) return true;
          if (!props.expandable?.expandedRowRender) return false;
          return props.expandable.rowExpandable ? props.expandable.rowExpandable(r) : true;
        });
      }
      return props.expandable?.defaultExpandedRowKeys ?? [];
    },
    {
      value: () => props.expandable?.expandedRowKeys,
      defaultValue: () => props.expandable?.defaultExpandedRowKeys,
    },
  );
  const expandedKeySet = computed(() => new Set(expandedRowKeys()));

  // Pagination state
  const pagCfg = (): TablePaginationConfig | null =>
    props.pagination === false ? null : (props.pagination ?? {});

  const [innerPage, setInnerPage] = useMergedState<number>(1, {
    value: () => pagCfg()?.current,
    defaultValue: () => pagCfg()?.defaultCurrent,
  });

  const [innerPageSize, setInnerPageSize] = useMergedState<number>(10, {
    value: () => pagCfg()?.pageSize,
    defaultValue: () => pagCfg()?.defaultPageSize,
  });

  // Active sorters (supports multi-column sort AND explicit controlled sortOrder: null)
  const activeSorters = computed<ActiveSorterEntry<RecordType>[]>(() => {
    const dataLeaves = layout().leaves.filter(
      (l): l is InternalLeaf<RecordType> & { col: ColumnType<RecordType> } =>
        l.kind === "data" && Boolean(l.col),
    );
    const hasControlled = dataLeaves.some((l) => l.col.sortOrder !== undefined);

    const list: ActiveSorterEntry<RecordType>[] = [];
    if (hasControlled) {
      for (const l of dataLeaves) {
        if (l.col.sortOrder === "ascend" || l.col.sortOrder === "descend") {
          list.push({
            col: l.col,
            colKey: l.colKey,
            order: l.col.sortOrder,
            multiple: typeof l.col.sorter === "object" ? l.col.sorter.multiple : undefined,
          });
        }
      }
    } else if (hasUserSorted() || innerSorts().length > 0) {
      for (const s of innerSorts()) {
        const leaf = dataLeaves.find((l) => l.colKey === s.colKey);
        if (leaf) {
          list.push({
            col: leaf.col,
            colKey: leaf.colKey,
            order: s.order,
            multiple: typeof leaf.col.sorter === "object" ? leaf.col.sorter.multiple : undefined,
          });
        }
      }
    } else {
      for (const l of dataLeaves) {
        if (l.col.defaultSortOrder === "ascend" || l.col.defaultSortOrder === "descend") {
          list.push({
            col: l.col,
            colKey: l.colKey,
            order: l.col.defaultSortOrder,
            multiple: typeof l.col.sorter === "object" ? l.col.sorter.multiple : undefined,
          });
        }
      }
    }

    list.sort((a, b) => (b.multiple ?? 0) - (a.multiple ?? 0));
    return list;
  });

  const sorterOrderMap = computed<Map<string, SortOrder>>(() => {
    const map = new Map<string, SortOrder>();
    for (const s of activeSorters()) map.set(s.colKey, s.order);
    return map;
  });

  const getSorterOrderFor = (colKey: string): SortOrder => sorterOrderMap().get(colKey) ?? null;

  const hasMultiSorter = () =>
    layout().leaves.some(
      (l) => l.kind === "data" && typeof l.col?.sorter === "object" && l.col.sorter.multiple !== undefined,
    );

  // Active filters (supports defaultFilteredValue + controlled filteredValue + internal state)
  const activeFilters = computed<Record<string, FilterValue | null>>(() => {
    const out: Record<string, FilterValue | null> = {};
    for (const leaf of layout().leaves) {
      if (leaf.kind !== "data" || !leaf.col) continue;
      if (leaf.col.filteredValue !== undefined) {
        out[leaf.colKey] = leaf.col.filteredValue;
      } else if (Object.prototype.hasOwnProperty.call(innerFilters(), leaf.colKey)) {
        out[leaf.colKey] = innerFilters()[leaf.colKey];
      } else if (leaf.col.defaultFilteredValue !== undefined) {
        out[leaf.colKey] = leaf.col.defaultFilteredValue;
      } else {
        out[leaf.colKey] = null;
      }
    }
    return out;
  });

  const computeProcessedData = (
    filtersMap: Record<string, FilterValue | null>,
    sortersList: ActiveSorterEntry<RecordType>[],
  ): RecordType[] => {
    let list = [...data()];
    for (const leaf of layout().leaves) {
      if (leaf.kind !== "data" || !leaf.col || !leaf.col.onFilter) continue;
      const vals = filtersMap[leaf.colKey];
      if (vals && vals.length > 0) {
        list = list.filter((rec) => vals.some((v) => leaf.col!.onFilter!(v, rec)));
      }
    }

    if (sortersList.length > 0) {
      list.sort((a, b) => {
        for (const s of sortersList) {
          const cmp =
            typeof s.col.sorter === "function"
              ? s.col.sorter
              : typeof s.col.sorter === "object"
                ? s.col.sorter.compare
                : undefined;
          if (!cmp) continue;
          const res = cmp(a, b, s.order);
          if (res !== 0) return s.order === "ascend" ? res : -res;
        }
        return 0;
      });
    }
    return list;
  };

  const processedData = computed(() => computeProcessedData(activeFilters(), activeSorters()));

  const totalCount = () => pagCfg()?.total ?? processedData().length;
  const pageSize = () => Math.max(1, innerPageSize());
  const totalPages = () => Math.max(1, Math.ceil(totalCount() / pageSize()));
  const currentPage = () => Math.min(Math.max(1, innerPage()), totalPages());

  const pagedRows = computed<RecordType[]>(() => {
    const p = pagCfg();
    const all = processedData();
    if (!p) return all;
    if (p.total !== undefined && p.total > all.length) return all;
    const start = (currentPage() - 1) * pageSize();
    return all.slice(start, start + pageSize());
  });

  const displayEntries = computed<TableDisplayEntry<RecordType>[]>(() => {
    const out: TableDisplayEntry<RecordType>[] = [];
    const expSet = expandedKeySet();
    const colName = childrenColName();
    const walk = (rows: RecordType[], indent: number) => {
      rows.forEach((rec, i) => {
        const key = getRowKey(rec, i);
        const kids = rec[colName];
        const hasKids = Array.isArray(kids) && kids.length > 0;
        out.push({ record: rec, key, index: i, indent, hasChildren: hasKids });
        if (hasKids && expSet.has(key)) {
          walk(kids as RecordType[], indent + 1);
        }
      });
    };
    walk(pagedRows(), 0);
    return out;
  });

  const hasAnyRowSpan = () => {
    if (props.virtual) return false;
    const entries = displayEntries();
    const ls = layout().leaves;
    for (const entry of entries) {
      for (const leaf of ls) {
        if (leaf.kind === "data" && leaf.col?.onCell) {
          const rs = leaf.col.onCell(entry.record, entry.index)?.rowSpan;
          if (rs !== undefined && rs > 1) return true;
        }
      }
    }
    return false;
  };

  const scrollToTopIfNeeded = () => {
    if (props.scroll?.scrollToFirstRowOnChange) {
      bodyScrollRef?.scrollTo({ y: 0, animated: false });
      scrollY.set(0);
    }
  };

  const buildSorterPayload = (
    list: ActiveSorterEntry<RecordType>[],
    fallbackCol?: ColumnType<RecordType>,
    fallbackKey?: string,
  ): SorterResult<RecordType> | SorterResult<RecordType>[] => {
    if (hasMultiSorter() && list.length > 1) {
      return list.map((s) => ({
        column: s.col,
        order: s.order,
        field: s.col.dataIndex,
        columnKey: s.colKey,
      }));
    }
    const top = list[0];
    if (top) {
      return {
        column: top.col,
        order: top.order,
        field: top.col.dataIndex,
        columnKey: top.colKey,
      };
    }
    return {
      column: fallbackCol,
      order: null,
      field: fallbackCol?.dataIndex,
      columnKey: fallbackKey,
    };
  };

  const emitChange = (
    action: "paginate" | "sort" | "filter",
    nextPage = currentPage(),
    nextPageSize = pageSize(),
    nextFilters = activeFilters(),
    nextSorters = activeSorters(),
    fallbackCol?: ColumnType<RecordType>,
    fallbackKey?: string,
  ) => {
    props.onChange?.(
      { ...(pagCfg() ?? {}), current: nextPage, pageSize: nextPageSize, total: totalCount() },
      nextFilters,
      buildSorterPayload(nextSorters, fallbackCol, fallbackKey),
      { currentDataSource: computeProcessedData(nextFilters, nextSorters), action },
    );
  };

  const toggleSort = (col: ColumnType<RecordType>, colKey: string) => {
    if (!col.sorter) return;
    const dirs = col.sortDirections ?? props.sortDirections ?? ["ascend", "descend"];
    const curOrder = getSorterOrderFor(colKey);
    let nextOrder: SortOrder;
    if (!curOrder) nextOrder = dirs[0] ?? "ascend";
    else {
      const idx = dirs.indexOf(curOrder);
      nextOrder = idx >= 0 && idx < dirs.length - 1 ? dirs[idx + 1] : null;
    }

    const isMulti = typeof col.sorter === "object" && col.sorter.multiple !== undefined;
    let nextList: Array<{ colKey: string; order: "ascend" | "descend" }>;
    if (isMulti) {
      const others = activeSorters()
        .filter((s) => s.colKey !== colKey)
        .map((s) => ({ colKey: s.colKey, order: s.order }));
      nextList = nextOrder ? [...others, { colKey, order: nextOrder }] : others;
    } else {
      nextList = nextOrder ? [{ colKey, order: nextOrder }] : [];
    }

    hasUserSorted.set(true);
    innerSorts.set(nextList);
    scrollToTopIfNeeded();

    const dataLeaves = layout().leaves.filter(
      (l): l is InternalLeaf<RecordType> & { col: ColumnType<RecordType> } =>
        l.kind === "data" && Boolean(l.col),
    );
    const enriched: ActiveSorterEntry<RecordType>[] = nextList
      .map((s) => {
        const lf = dataLeaves.find((l) => l.colKey === s.colKey);
        if (!lf) return null;
        return {
          col: lf.col,
          colKey: s.colKey,
          order: s.order,
          multiple: typeof lf.col.sorter === "object" ? lf.col.sorter.multiple : undefined,
        } as ActiveSorterEntry<RecordType>;
      })
      .filter((x): x is ActiveSorterEntry<RecordType> => x !== null)
      .sort((a, b) => (b.multiple ?? 0) - (a.multiple ?? 0));

    emitChange("sort", currentPage(), pageSize(), activeFilters(), enriched, col, colKey);
  };

  const resolveRowsForKeys = (keys: Key[]): RecordType[] => {
    const byKey = recordByKey();
    const preserve = Boolean(props.rowSelection?.preserveSelectedRowKeys);
    const out: RecordType[] = [];
    for (const k of keys) {
      const rec = byKey.get(k) ?? (preserve ? recordCache.get(k) : undefined);
      if (rec) out.push(rec);
    }
    return out;
  };

  const updateSelection = (
    nextKeys: Key[],
    infoType: "all" | "none" | "invert" | "single" | "multiple",
    toggledRecord?: RecordType,
    toggledSelected?: boolean,
  ) => {
    const prevSet = new Set(selectedRowKeys());
    const dedup = Array.from(new Set(nextKeys));
    setSelectedRowKeys(dedup);
    const selectedRows = resolveRowsForKeys(dedup);
    if (toggledRecord !== undefined && toggledSelected !== undefined) {
      props.rowSelection?.onSelect?.(toggledRecord, toggledSelected, selectedRows);
    }
    if (infoType === "all") {
      const dedupSet = new Set(dedup);
      const addedKeys = dedup.filter((k) => !prevSet.has(k));
      const removedKeys = Array.from(prevSet).filter((k) => !dedupSet.has(k));
      const isSelectAll = addedKeys.length > 0 || removedKeys.length === 0;
      const changeRows = resolveRowsForKeys(isSelectAll ? addedKeys : removedKeys);
      props.rowSelection?.onSelectAll?.(isSelectAll, selectedRows, changeRows);
    } else if (infoType === "none") {
      const removedKeys = Array.from(prevSet).filter((k) => !dedup.includes(k));
      const removed = resolveRowsForKeys(removedKeys);
      props.rowSelection?.onSelectAll?.(false, selectedRows, removed);
      if (dedup.length === 0) props.rowSelection?.onSelectNone?.();
    } else if (infoType === "invert") {
      props.rowSelection?.onSelectInvert?.(dedup);
    }
    props.rowSelection?.onChange?.(dedup, selectedRows, { type: infoType });
  };

  const isRowDisabled = (rec: RecordType) => Boolean(props.rowSelection?.getCheckboxProps?.(rec)?.disabled);
  const checkStrictly = () => props.rowSelection?.checkStrictly !== false;

  const selectableCurrentKeys = computed(() =>
    displayEntries()
      .filter((e) => !isRowDisabled(e.record))
      .map((e) => e.key),
  );

  const selectableAllKeys = computed(() =>
    flattenAllRecords(processedData(), childrenColName(), props.rowKey)
      .filter((e) => !isRowDisabled(e.record))
      .map((e) => e.key),
  );

  const toggleRowSelection = (record: RecordType, key: Key, isCurrentlySelected: boolean) => {
    if (isRowDisabled(record)) return;
    if ((props.rowSelection?.type ?? "checkbox") === "radio") {
      if (isCurrentlySelected) return;
      updateSelection([key], "single", record, true);
      return;
    }

    const prevSet = new Set(selectedRowKeys());
    const nextVal = !isCurrentlySelected;

    if (!checkStrictly() && hasTreeChildren()) {
      const map = flattenedByKey();
      const descKeys = collectDescendantKeys(record, childrenColName(), props.rowKey);
      const targetKeys = [key, ...descKeys];
      for (const tk of targetKeys) {
        const entry = map.get(tk);
        if (entry && isRowDisabled(entry.record)) continue;
        if (nextVal) prevSet.add(tk);
        else prevSet.delete(tk);
      }
      let parentKey = map.get(key)?.parentKey ?? null;
      while (parentKey !== null) {
        const parent = map.get(parentKey);
        if (!parent) break;
        const enabledKids = parent.childKeys.filter((ck) => {
          const rec = map.get(ck)?.record;
          return !rec || !isRowDisabled(rec);
        });
        if (enabledKids.length > 0 && enabledKids.every((ck) => prevSet.has(ck))) {
          prevSet.add(parentKey);
        } else {
          prevSet.delete(parentKey);
        }
        parentKey = parent.parentKey;
      }
    } else {
      if (nextVal) prevSet.add(key);
      else prevSet.delete(key);
    }

    updateSelection(Array.from(prevSet), "multiple", record, nextVal);
  };

  // Single O(N) bottom-up pass for tree indeterminate selection state
  const indeterminateKeySet = computed<Set<Key>>(() => {
    const out = new Set<Key>();
    if (checkStrictly() || !hasTreeChildren()) return out;
    const flat = allFlattened();
    const selSet = selectedKeySet();
    const hasSelectedDesc = new Set<Key>();
    for (let i = flat.length - 1; i >= 0; i -= 1) {
      const entry = flat[i]!;
      let anyChildSelected = false;
      for (const ck of entry.childKeys) {
        if (selSet.has(ck) || hasSelectedDesc.has(ck)) {
          anyChildSelected = true;
          break;
        }
      }
      if (anyChildSelected) {
        hasSelectedDesc.add(entry.key);
        if (!selSet.has(entry.key)) out.add(entry.key);
      }
    }
    return out;
  });

  const isTreeRowIndeterminate = (_record: RecordType, key: Key): boolean => indeterminateKeySet().has(key);

  const canExpandRecord = (record: RecordType, hasChildren: boolean): boolean => {
    if (hasChildren) return true;
    if (!props.expandable?.expandedRowRender) return false;
    return props.expandable.rowExpandable ? props.expandable.rowExpandable(record) : true;
  };

  const allExpandableKeys = computed<Key[]>(() => {
    const out: Key[] = [];
    const walk = (rows: RecordType[]) => {
      rows.forEach((r, i) => {
        const kids = r[childrenColName()];
        const hasKids = Array.isArray(kids) && kids.length > 0;
        if (canExpandRecord(r, hasKids)) {
          out.push(getRowKey(r, i));
        }
        if (hasKids) walk(kids as RecordType[]);
      });
    };
    walk(processedData());
    return out;
  });

  const toggleExpandRow = (record: RecordType, key: Key) => {
    const isExp = expandedKeySet().has(key);
    const curKeys = expandedRowKeys();
    const next = isExp ? curKeys.filter((k) => k !== key) : [...curKeys, key];
    setExpandedRowKeys(next);
    props.expandable?.onExpand?.(!isExp, record);
    props.expandable?.onExpandedRowsChange?.(next);
    props.onUpdateExpandedRowKeys?.(next);
  };

  const toggleExpandAll = () => {
    const allKeys = allExpandableKeys();
    const curSet = expandedKeySet();
    const allExpanded = allKeys.length > 0 && allKeys.every((k) => curSet.has(k));
    const next = allExpanded ? [] : allKeys;
    setExpandedRowKeys(next);
    props.expandable?.onExpandAll?.(!allExpanded, resolveRowsForKeys(next));
    props.expandable?.onExpandedRowsChange?.(next);
    props.onUpdateExpandedRowKeys?.(next);
  };

  const headerTextStyle = (): TextStyle => ({
    fontSize: cellFontSize(),
    fontWeight: "600",
    color: tableTokens().headerColor,
  });

  const cellTextStyle = (): TextStyle => ({
    fontSize: cellFontSize(),
    color: token().colorText,
  });

  const leafWidthStyle = (leaf: InternalLeaf<RecordType>): ViewStyle => {
    if (leaf.width !== undefined) return { width: leaf.width, flexShrink: 0 };
    return { flex: 1, minWidth: leaf.col?.minWidth ?? 80 };
  };

  const spanWidthStyle = (startIdx: number, spanCount: number): ViewStyle => {
    const slice = layout().leaves.slice(startIdx, startIdx + spanCount);
    if (slice.length > 0 && slice.every((l) => typeof l.width === "number")) {
      const totalW = slice.reduce((acc, l) => acc + (l.width as number), 0);
      return { width: totalW, flexShrink: 0 };
    }
    if (slice.length > 0 && slice.every((l) => typeof l.width === "string" && l.width.endsWith("%"))) {
      const totalPct = slice.reduce((acc, l) => acc + parseFloat(l.width as string), 0);
      return { width: `${totalPct}%` as `${number}%`, flexShrink: 0 };
    }
    return { flex: spanCount, minWidth: spanCount * 80 };
  };

  const showShadowLeft = () => layout().hasFixedLeft && scrollX() > 1;
  const showShadowRight = () =>
    layout().hasFixedRight && hContentW() > hViewportW() + 1 && scrollX() < hContentW() - hViewportW() - 1;

  const leafFixedStyle = (leaf: InternalLeaf<RecordType>, bgColor: string, zIndex: number): ViewStyle => {
    const insideVerticalScroll = props.scroll?.y !== undefined;
    const hasHorizScroll = Boolean(props.scroll?.x);
    const shadowCol = token().isDark ? "rgba(0, 0, 0, 0.45)" : "rgba(5, 5, 5, 0.08)";
    if (leaf.fixed === "left") {
      if (!hasHorizScroll && !insideVerticalScroll) {
        return { position: "relative", zIndex, backgroundColor: bgColor };
      }
      return insideVerticalScroll
        ? {
            position: "relative",
            zIndex,
            backgroundColor: bgColor,
            transform: [{ translateX: scrollX() }],
            boxShadow: leaf.isLastFixedLeft && showShadowLeft() ? `6px 0 8px -4px ${shadowCol}` : undefined,
          }
        : {
            position: "sticky",
            left: leaf.fixedLeftOffset ?? 0,
            zIndex,
            backgroundColor: bgColor,
            boxShadow: leaf.isLastFixedLeft && showShadowLeft() ? `6px 0 8px -4px ${shadowCol}` : undefined,
          };
    }
    if (leaf.fixed === "right") {
      if (!hasHorizScroll && !insideVerticalScroll) {
        return { position: "relative", zIndex, backgroundColor: bgColor };
      }
      const rightDelta =
        hViewportW() > 0 && hContentW() > hViewportW()
          ? -Math.max(0, hContentW() - hViewportW() - scrollX())
          : 0;
      return insideVerticalScroll
        ? {
            position: "relative",
            zIndex,
            backgroundColor: bgColor,
            transform: [{ translateX: rightDelta }],
            boxShadow: leaf.isFirstFixedRight && showShadowRight() ? `-6px 0 8px -4px ${shadowCol}` : undefined,
          }
        : {
            position: "sticky",
            right: leaf.fixedRightOffset ?? 0,
            zIndex,
            backgroundColor: bgColor,
            boxShadow: leaf.isFirstFixedRight && showShadowRight() ? `-6px 0 8px -4px ${shadowCol}` : undefined,
          };
    }
    return {};
  };

  const headerFixedStyle = (hc: HeaderCell<RecordType>, bgColor: string): ViewStyle => {
    const hasHorizScroll = Boolean(props.scroll?.x);
    const shadowCol = token().isDark ? "rgba(0, 0, 0, 0.45)" : "rgba(5, 5, 5, 0.08)";
    if (hc.fixed === "left") {
      if (!hasHorizScroll) return { position: "relative", zIndex: 5, backgroundColor: bgColor };
      return {
        position: "sticky",
        left: hc.fixedLeftOffset ?? 0,
        zIndex: 5,
        backgroundColor: bgColor,
        boxShadow: hc.isLastFixedLeft && showShadowLeft() ? `6px 0 8px -4px ${shadowCol}` : undefined,
      };
    }
    if (hc.fixed === "right") {
      if (!hasHorizScroll) return { position: "relative", zIndex: 5, backgroundColor: bgColor };
      return {
        position: "sticky",
        right: hc.fixedRightOffset ?? 0,
        zIndex: 5,
        backgroundColor: bgColor,
        boxShadow: hc.isFirstFixedRight && showShadowRight() ? `-6px 0 8px -4px ${shadowCol}` : undefined,
      };
    }
    return {};
  };

  const getPaginationAlign = (pos?: string): "start" | "center" | "end" => {
    if (!pos) return "end";
    if (pos.endsWith("Start") || pos.endsWith("Left")) return "start";
    if (pos.endsWith("Center")) return "center";
    return "end";
  };

  const getPaginationPlacement = (side: "top" | "bottom"): string | undefined => {
    const p = pagCfg();
    if (!p) return undefined;
    const pos = p.placement ?? p.position ?? ["bottomEnd"];
    if (pos.includes("none")) return undefined;
    return pos.find((item) => item.startsWith(side));
  };

  const renderPaginationBar = (placement?: string) => {
    const p = pagCfg();
    if (!p) return null;
    const { placement: _pl, position: _pos, classes: pCls, styles: pSty, onChange: pOnChange, onShowSizeChange: pOnSize, size: pSize, ...rest } = p;
    const pClsObj = typeof pCls === "object" && pCls ? pCls : undefined;
    const pStyObj = typeof pSty === "object" && pSty ? pSty : undefined;
    return (
      <View style={{ paddingVertical: 16 }}>
        <Pagination
          {...rest}
          current={currentPage()}
          pageSize={pageSize()}
          total={totalCount()}
          size={pSize ?? (tableSize() === "small" ? "small" : undefined)}
          align={getPaginationAlign(placement)}
          classes={{
            root: cx(semantic().classes.paginationRoot, pClsObj?.root),
            item: cx(semantic().classes.paginationItem, pClsObj?.item),
          }}
          styles={{
            root: mergeStyles(semantic().styles.paginationRoot, pStyObj?.root),
            item: mergeStyles(semantic().styles.paginationItem, pStyObj?.item),
          }}
          onChange={(nextPage, nextSize) => {
            const pageChanged = nextPage !== currentPage();
            const sizeChanged = nextSize !== pageSize();
            setInnerPage(nextPage);
            if (sizeChanged) setInnerPageSize(nextSize);
            if (pageChanged || sizeChanged) scrollToTopIfNeeded();
            pOnChange?.(nextPage, nextSize);
            emitChange("paginate", nextPage, nextSize);
          }}
          onShowSizeChange={(cur, sz) => {
            setInnerPageSize(sz);
            setInnerPage(cur);
            pOnSize?.(cur, sz);
          }}
        />
      </View>
    );
  };

  const renderSummaryBlock = (mode: "top" | "bottom" | "normal") => {
    if (!props.summary) return null;
    const node = props.summary(pagedRows());
    if (!node) return null;
    const tt = tableTokens();
    return (
      <SummaryContext.Provider
        value={{
          leaves: () => layout().leaves as InternalLeaf<Record<string, unknown>>[],
          bordered,
          borderColor: () => tt.borderColor,
          bgColor: () => token().colorBgContainer,
          cellPad,
          fontSize: cellFontSize,
          fixed: () => (mode === "normal" ? undefined : mode),
          stickyShadowLeft: showShadowLeft,
          stickyShadowRight: showShadowRight,
          hasHorizontalScroll: () => Boolean(props.scroll?.x),
          reportFixed: (f) => {
            if (summaryFixed() !== f) summaryFixed.set(f);
          },
        }}
      >
        {renderNode(node)}
      </SummaryContext.Provider>
    );
  };

  const stickyCfg = () => (typeof props.sticky === "object" ? props.sticky : props.sticky ? {} : null);

  const renderTableGrid = () => {
    const tt = tableTokens();
    const minTableW = () => {
      const sx = props.scroll?.x;
      if (sx === "max-content" || sx === true) return getEstimatedTotalWidth(layout().leaves, 120);
      if (typeof sx === "number" || typeof sx === "string") return parseColWidth(sx);
      return undefined;
    };

    const resolvedHeaderRows = computed(() => resolveHeaderRowSpans(layout().headerRows));
    const hasTopSummary = () => Boolean(props.summary) && summaryFixed() === "top";
    const hasBottomSummary = () =>
      Boolean(props.summary) && (summaryFixed() === true || summaryFixed() === "bottom");

    const renderBody = () => (
      <TableBody
        tableProps={props}
        tableTokens={tableTokens}
        tableLocale={tableLocale}
        semantic={semantic}
        bordered={bordered}
        rowHoverable={rowHoverable}
        hasExpandCol={hasExpandCol}
        hasTreeChildren={hasTreeChildren}
        cellFontSize={cellFontSize}
        cellPad={cellPad}
        cellTextStyle={cellTextStyle}
        estimatedRowHeight={estimatedRowHeight}
        scrollY={scrollY}
        vViewportH={vViewportH}
        leaves={() => layout().leaves}
        displayEntries={displayEntries}
        enableRowSpan={hasAnyRowSpan}
        rowHeights={rowHeights}
        onMeasureRowHeight={(visualIdx, h) => rowHeights.update((prev) => ({ ...prev, [visualIdx]: h }))}
        selectedRowKeys={selectedRowKeys}
        selectedKeySet={selectedKeySet}
        expandedRowKeys={expandedRowKeys}
        expandedKeySet={expandedKeySet}
        getSorterOrderFor={getSorterOrderFor}
        leafWidthStyle={leafWidthStyle}
        spanWidthStyle={spanWidthStyle}
        leafFixedStyle={leafFixedStyle}
        isRowDisabled={isRowDisabled}
        isTreeRowIndeterminate={isTreeRowIndeterminate}
        canExpandRecord={canExpandRecord}
        onToggleRowSelection={toggleRowSelection}
        onToggleExpandRow={toggleExpandRow}
      />
    );

    const tableCore = (
      <View
        style={{
          minWidth: minTableW(),
          width: minTableW() ? undefined : "100%",
          borderTopWidth: bordered() ? 1 : 0,
          borderLeftWidth: bordered() ? 1 : 0,
          borderColor: tt.borderColor,
          borderTopLeftRadius: props.title ? 0 : tt.headerBorderRadius,
          borderTopRightRadius: props.title ? 0 : tt.headerBorderRadius,
        }}
      >
        <If when={showHeader()}>
          <TableHeader
            tableProps={props}
            prefixCls={prefixCls}
            tableTokens={tableTokens}
            tableLocale={tableLocale}
            semantic={semantic}
            bordered={bordered}
            cellFontSize={cellFontSize}
            cellPad={cellPad}
            headerTextStyle={headerTextStyle}
            resolvedHeaderRows={resolvedHeaderRows}
            spanWidthStyle={spanWidthStyle}
            headerFixedStyle={headerFixedStyle}
            stickyCfg={stickyCfg}
            activeFilters={activeFilters}
            getSorterOrderFor={getSorterOrderFor}
            selectedRowKeys={selectedRowKeys}
            selectedKeySet={selectedKeySet}
            expandedRowKeys={expandedRowKeys}
            expandedKeySet={expandedKeySet}
            selectableCurrentKeys={selectableCurrentKeys}
            selectableAllKeys={selectableAllKeys}
            allExpandableKeys={allExpandableKeys}
            openFilterCol={openFilterCol}
            setOpenFilterCol={(k) => openFilterCol.set(k)}
            selectionMenuOpen={selectionMenuOpen}
            setSelectionMenuOpen={(v) => selectionMenuOpen.set(v)}
            selectionAnchorRef={selectionAnchorRef}
            setSelectionAnchorRef={(el) => selectionAnchorRef.set(el)}
            colWidthOverrides={colWidthOverrides}
            measuredColWidths={measuredColWidths}
            onResizeColumn={(col, colKey, nextW) => {
              colWidthOverrides.update((prev) => ({ ...prev, [colKey]: nextW }));
              props.onResizeColumn?.(nextW, col, colKey);
            }}
            onToggleSort={toggleSort}
            onFilterCommit={(colKey, nextVals, shouldClose) => {
              const nextF = { ...activeFilters(), [colKey]: nextVals };
              innerFilters.set(nextF);
              setInnerPage(1);
              scrollToTopIfNeeded();
              if (shouldClose) openFilterCol.set(null);
              emitChange("filter", 1, pageSize(), nextF);
            }}
            onUpdateSelection={(nextKeys, infoType) => updateSelection(nextKeys, infoType)}
            onToggleExpandAll={toggleExpandAll}
          />
        </If>

        <If when={hasTopSummary()}>
          <View
            style={{
              position: stickyCfg() ? "sticky" : "relative",
              top: stickyCfg() ? (stickyCfg()!.offsetSummary ?? 0) : undefined,
              zIndex: 4,
            }}
          >
            {renderSummaryBlock("top")}
          </View>
        </If>

        <If when={props.scroll?.y !== undefined} else={renderBody()}>
          <Scroll
            ref={(el) => {
              bodyScrollRef = el;
            }}
            onLayout={(e) => {
              const h = Math.round(e.bounds.size.height);
              if (h > 0 && vViewportH() !== h) vViewportH.set(h);
            }}
            onScroll={(e) => {
              throttledScrollY(e.offset.y);
            }}
            style={{ maxHeight: parseColWidth(props.scroll?.y) }}
          >
            {renderBody()}
          </Scroll>
        </If>

        <If when={Boolean(props.summary) && !hasTopSummary()}>
          <View
            style={{
              position: hasBottomSummary() && stickyCfg() ? "sticky" : "relative",
              bottom: hasBottomSummary() && stickyCfg() ? (stickyCfg()!.offsetSummary ?? 0) : undefined,
              zIndex: hasBottomSummary() ? 4 : undefined,
            }}
          >
            {renderSummaryBlock(hasBottomSummary() ? "bottom" : "normal")}
          </View>
        </If>
      </View>
    );

    const CustomTable = props.components?.table;
    const maybeWrappedCore = CustomTable ? <CustomTable>{tableCore}</CustomTable> : tableCore;

    return props.scroll?.x !== undefined ? (
      <Scroll
        horizontal
        scrollbar={true}
        onLayout={(e) => {
          const w = Math.round(e.bounds.size.width);
          if (w > 0 && hViewportW() !== w) hViewportW.set(w);
        }}
        onScroll={(e) => {
          throttledScrollX(e.offset.x);
        }}
        contentStyle={{ minWidth: "100%" }}
      >
        <View
          onLayout={(e) => {
            const w = Math.round(e.bounds.size.width);
            if (w > 0 && hContentW() !== w) hContentW.set(w);
          }}
          style={{ minWidth: minTableW(), width: minTableW() ? undefined : "100%" }}
        >
          {maybeWrappedCore}
        </View>
      </Scroll>
    ) : (
      maybeWrappedCore
    );
  };

  const tt = tableTokens;

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles(
        {
          position: "relative",
          width: "100%",
          backgroundColor: token().colorBgContainer,
        },
        semantic().styles.root,
        props.style,
      )}
    >
      <If when={props.columns === undefined && props.children !== undefined}>
        <TableColumnContext.Provider value={colCollector}>
          <View style={{ display: "none" }}>{props.children}</View>
        </TableColumnContext.Provider>
      </If>

      <Spin {...(spinProps() ?? {})} spinning={isLoading()}>
        <If when={Boolean(getPaginationPlacement("top"))}>
          {() => renderPaginationBar(getPaginationPlacement("top"))}
        </If>

        <If when={Boolean(props.title)}>
          <View
            class={semantic().classes.title}
            style={mergeStyles(
              {
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderTopWidth: bordered() ? 1 : 0,
                borderLeftWidth: bordered() ? 1 : 0,
                borderRightWidth: bordered() ? 1 : 0,
                borderColor: tt().borderColor,
                borderTopLeftRadius: tt().headerBorderRadius,
                borderTopRightRadius: tt().headerBorderRadius,
              },
              semantic().styles.title,
            )}
          >
            {renderNode(props.title!(pagedRows()), {
              fontSize: cellFontSize(),
              color: tt().headerColor,
              fontWeight: "500",
            })}
          </View>
        </If>

        <View
          class={cx(semantic().classes.section, semantic().classes.content)}
          style={mergeStyles(semantic().styles.section, semantic().styles.content)}
        >
          {renderTableGrid()}
        </View>

        <If when={Boolean(props.footer)}>
          <View
            class={semantic().classes.footer}
            style={mergeStyles(
              {
                paddingHorizontal: 16,
                paddingVertical: 12,
                backgroundColor: tt().footerBg,
                borderBottomWidth: 1,
                borderLeftWidth: bordered() ? 1 : 0,
                borderRightWidth: bordered() ? 1 : 0,
                borderColor: tt().borderColor,
                borderBottomLeftRadius: tt().headerBorderRadius,
                borderBottomRightRadius: tt().headerBorderRadius,
              },
              semantic().styles.footer,
            )}
          >
            {renderNode(props.footer!(pagedRows()), {
              fontSize: cellFontSize(),
              color: tt().footerColor,
            })}
          </View>
        </If>

        <If when={Boolean(getPaginationPlacement("bottom"))}>
          {() => renderPaginationBar(getPaginationPlacement("bottom"))}
        </If>
      </Spin>
    </View>
  );
}

export const Table = Object.assign(TableComponent, {
  Column: TableColumn,
  ColumnGroup: TableColumnGroup,
  Summary: TableSummary,
  SELECTION_ALL,
  SELECTION_INVERT,
  SELECTION_NONE,
  EXPAND_COLUMN,
  SELECTION_COLUMN,
});

export {
  TableColumn as Column,
  TableColumnGroup as ColumnGroup,
  TableSummary as Summary,
  TableSummaryRow as SummaryRow,
  TableSummaryCell as SummaryCell,
};

export default Table;
