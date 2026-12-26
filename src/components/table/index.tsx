import { context, Scroll, signal, Text, View } from "nsh";
import { Input as BaseInput } from "nsh/base";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { PopupOverlay } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles, toNumber } from "../_utils/style";
import { normalizeSize, useConfig, useLocale, type SizeType } from "../config-provider";
import { Icon } from "../icon";
import { useToken } from "../../theme";

export type Key = string | number;
export type SortOrder = "descend" | "ascend" | null;
export type FilterValue = Array<Key | boolean>;
export type DataIndex = string | number | readonly (string | number)[];
export type RowSelectionType = "checkbox" | "radio";

export const SELECTION_ALL = "SELECT_ALL" as const;
export const SELECTION_INVERT = "SELECT_INVERT" as const;
export const SELECTION_NONE = "SELECT_NONE" as const;
export const EXPAND_COLUMN = { __nui_expand_column: true } as const;
export const SELECTION_COLUMN = { __nui_selection_column: true } as const;

export interface ColumnFilterItem {
  text: JSX.Element;
  value: Key | boolean;
  children?: ColumnFilterItem[];
}

export interface SelectionItem {
  key: string;
  text: JSX.Element;
  onSelect?: (currentRowKeys: Key[]) => void;
}

export type SelectionItemEntry =
  | SelectionItem
  | typeof SELECTION_ALL
  | typeof SELECTION_INVERT
  | typeof SELECTION_NONE;

export interface ColumnType<RecordType = Record<string, unknown>> {
  key?: Key;
  title?: JSX.Element | ((props: { sortOrder?: SortOrder }) => JSX.Element);
  dataIndex?: DataIndex;
  width?: number | string;
  minWidth?: number;
  align?: "left" | "center" | "right";
  fixed?: boolean | "left" | "right";
  ellipsis?: boolean | { showTitle?: boolean };
  colSpan?: number;
  sorter?:
    | boolean
    | ((a: RecordType, b: RecordType, sortOrder?: SortOrder) => number)
    | {
        compare?: (a: RecordType, b: RecordType, sortOrder?: SortOrder) => number;
        multiple?: number;
      };
  sortOrder?: SortOrder;
  defaultSortOrder?: SortOrder;
  sortDirections?: SortOrder[];
  filters?: ColumnFilterItem[];
  onFilter?: (value: Key | boolean, record: RecordType) => boolean;
  filterSearch?: boolean | ((input: string, item: ColumnFilterItem) => boolean);
  filterMultiple?: boolean;
  filteredValue?: FilterValue | null;
  defaultFilteredValue?: FilterValue | null;
  filterDropdown?: JSX.Element | ((props: {
    selectedKeys: Key[];
    setSelectedKeys: (keys: Key[]) => void;
    confirm: () => void;
    clearFilters: () => void;
    close: () => void;
  }) => JSX.Element);
  render?: (value: unknown, record: RecordType, index: number) => JSX.Element;
  customRender?: (ctx: { text: unknown; value: unknown; record: RecordType; index: number; column: ColumnType<RecordType> }) => JSX.Element;
  class?: string;
  headerStyle?: StyleProp<ViewStyle>;
  cellStyle?: StyleProp<ViewStyle>;
}

export interface ColumnGroupType<RecordType = Record<string, unknown>> extends Omit<ColumnType<RecordType>, "dataIndex"> {
  children: ColumnsType<RecordType>;
  dataIndex?: never;
}

export type ColumnsType<RecordType = Record<string, unknown>> = Array<
  | ColumnGroupType<RecordType>
  | ColumnType<RecordType>
  | typeof SELECTION_COLUMN
  | typeof EXPAND_COLUMN
>;

export interface TableRowSelection<T = Record<string, unknown>> {
  type?: RowSelectionType;
  selectedRowKeys?: Key[];
  defaultSelectedRowKeys?: Key[];
  onChange?: (selectedRowKeys: Key[], selectedRows: T[], info: { type: "all" | "none" | "invert" | "single" | "multiple" }) => void;
  onSelect?: (record: T, selected: boolean, selectedRows: T[]) => void;
  getCheckboxProps?: (record: T) => { disabled?: boolean; name?: string };
  hideSelectAll?: boolean;
  fixed?: boolean | "left" | "right";
  columnWidth?: number | string;
  columnTitle?: JSX.Element;
  selections?: boolean | SelectionItemEntry[];
}

export interface ExpandableConfig<T = Record<string, unknown>> {
  expandedRowKeys?: Key[];
  defaultExpandedRowKeys?: Key[];
  defaultExpandAllRows?: boolean;
  expandedRowRender?: (record: T, index: number, indent: number, expanded: boolean) => JSX.Element;
  rowExpandable?: (record: T) => boolean;
  onExpand?: (expanded: boolean, record: T) => void;
  onExpandedRowsChange?: (expandedKeys: Key[]) => void;
  expandRowByClick?: boolean;
  columnWidth?: number | string;
  expandIcon?: (props: { expanded: boolean; record: T; expandable: boolean; onExpand: () => void }) => JSX.Element;
  childrenColumnName?: string;
}

export interface TablePaginationConfig {
  current?: number;
  defaultCurrent?: number;
  pageSize?: number;
  defaultPageSize?: number;
  total?: number;
  pageSizeOptions?: Array<number | string>;
  showSizeChanger?: boolean;
  showTotal?: (total: number, range: [number, number]) => JSX.Element;
  hideOnSinglePage?: boolean;
  simple?: boolean;
  placement?: Array<"topStart" | "topCenter" | "topEnd" | "bottomStart" | "bottomCenter" | "bottomEnd" | "none">;
  position?: Array<"topLeft" | "topCenter" | "topRight" | "bottomLeft" | "bottomCenter" | "bottomRight" | "none">;
  onChange?: (page: number, pageSize: number) => void;
  onShowSizeChange?: (current: number, size: number) => void;
}

export interface SorterResult<RecordType = Record<string, unknown>> {
  column?: ColumnType<RecordType>;
  order?: SortOrder;
  field?: DataIndex;
  columnKey?: Key;
}

export type TableSemanticName = "root" | "section" | "title" | "footer" | "content" | "header" | "body";

export interface TableProps<RecordType extends Record<string, unknown> = Record<string, unknown>> {
  columns?: ColumnsType<RecordType>;
  dataSource?: RecordType[];
  rowKey?: string | ((record: RecordType, index?: number) => Key);
  rowSelection?: TableRowSelection<RecordType>;
  expandable?: ExpandableConfig<RecordType>;
  pagination?: false | TablePaginationConfig;
  bordered?: boolean;
  size?: SizeType;
  loading?: boolean | { tip?: JSX.Element; spinning?: boolean };
  showHeader?: boolean;
  sticky?: boolean;
  scroll?: { x?: number | string | true; y?: number | string };
  title?: (data: RecordType[]) => JSX.Element;
  footer?: (data: RecordType[]) => JSX.Element;
  summary?: (data: RecordType[]) => JSX.Element;
  rowClassName?: string | ((record: RecordType, index: number) => string);
  onRow?: (record: RecordType, index: number) => { onPress?: () => void; onClick?: () => void; style?: StyleProp<ViewStyle> };
  onChange?: (
    pagination: TablePaginationConfig,
    filters: Record<string, FilterValue | null>,
    sorter: SorterResult<RecordType>,
    extra: { currentDataSource: RecordType[]; action: "paginate" | "sort" | "filter" },
  ) => void;
  emptyText?: JSX.Element;
  sortDirections?: SortOrder[];
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TableProps<RecordType>, TableSemanticName>;
  styles?: SemanticStylesType<TableProps<RecordType>, TableSemanticName>;
  children?: JSX.Element;
}

// ---------------------------------------------------------------------------
// Summary & Column sub-components (antdv-next API parity)
// ---------------------------------------------------------------------------
type ColWidthValue = number | `${number}%`;

const SummaryContext = context<{ leafWidths: () => Array<ColWidthValue | undefined>; bordered: () => boolean }>({
  leafWidths: () => [],
  bordered: () => false,
});

export function TableColumn<RecordType = Record<string, unknown>>(_props: ColumnType<RecordType>): JSX.Element {
  return null;
}
export function TableColumnGroup<RecordType = Record<string, unknown>>(_props: {
  title?: JSX.Element;
  children?: JSX.Element;
} & Partial<ColumnType<RecordType>>): JSX.Element {
  return null;
}

export function TableSummaryRow(props: { style?: StyleProp<ViewStyle>; class?: string; children?: JSX.Element }): JSX.Element {
  const { token } = useToken();
  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "stretch",
          borderTopWidth: 1,
          borderColor: token().colorSplit,
          backgroundColor: token().colorFillAlter,
        },
        props.style,
      )}
    >
      {props.children}
    </View>
  );
}

export function TableSummaryCell(props: {
  index: number;
  colSpan?: number;
  align?: "left" | "center" | "right";
  style?: StyleProp<ViewStyle>;
  class?: string;
  children?: JSX.Element;
}): JSX.Element {
  const { token } = useToken();
  const sCtx = SummaryContext();
  const span = () => Math.max(1, props.colSpan ?? 1);
  const colStyle = (): ViewStyle => {
    const slice = sCtx.leafWidths().slice(props.index, props.index + span());
    if (slice.length > 0 && slice.every((w) => typeof w === "number")) {
      const totalW = (slice as number[]).reduce((acc, w) => acc + w, 0);
      return { width: totalW, flexShrink: 0 };
    }
    if (slice.length > 0 && slice.every((w) => typeof w === "string" && w.endsWith("%"))) {
      const totalPct = (slice as string[]).reduce((acc, w) => acc + parseFloat(w), 0);
      return { width: `${totalPct}%` as `${number}%`, flexShrink: 0 };
    }
    return { flex: span() };
  };

  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          paddingHorizontal: 16,
          paddingVertical: 12,
          justifyContent: "center",
          alignItems:
            props.align === "center" ? "center" : props.align === "right" ? "flex-end" : "flex-start",
          borderRightWidth: sCtx.bordered() ? 1 : 0,
          borderColor: token().colorBorderSecondary,
        },
        colStyle(),
        props.style,
      )}
    >
      {renderNode(props.children, { fontSize: token().fontSize, color: token().colorText, fontWeight: "500" })}
    </View>
  );
}

function TableSummaryComponent(props: { fixed?: boolean | "top" | "bottom"; children?: JSX.Element }): JSX.Element {
  return <View>{props.children}</View>;
}

export const TableSummary = Object.assign(TableSummaryComponent, {
  Row: TableSummaryRow,
  Cell: TableSummaryCell,
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getByDataIndex(record: Record<string, unknown>, dataIndex: DataIndex | undefined): unknown {
  if (dataIndex === undefined) return undefined;
  if (Array.isArray(dataIndex)) {
    let cur: unknown = record;
    for (const seg of dataIndex) {
      if (cur && typeof cur === "object") cur = (cur as Record<string, unknown>)[String(seg)];
      else return undefined;
    }
    return cur;
  }
  return record[String(dataIndex)];
}

function getColKey<T>(col: ColumnType<T>, fallbackIdx: number): string {
  if (col.key !== undefined) return String(col.key);
  if (col.dataIndex !== undefined) {
    return Array.isArray(col.dataIndex) ? col.dataIndex.join(".") : String(col.dataIndex);
  }
  return `__col_${fallbackIdx}`;
}

interface InternalLeaf<T> {
  kind: "selection" | "expand" | "data";
  colKey: string;
  col?: ColumnType<T>;
  width?: ColWidthValue;
  fixed?: boolean | "left" | "right";
}

interface HeaderCell<T> {
  kind: "selection" | "expand" | "data";
  colKey: string;
  col?: ColumnType<T>;
  title?: ColumnType<T>["title"];
  leafStart: number;
  leafCount: number;
  rowSpan: number;
  fixed?: boolean | "left" | "right";
}

function isSpecialSelection(c: unknown): boolean {
  return c === SELECTION_COLUMN || (typeof c === "object" && c !== null && "__nui_selection_column" in c);
}
function isSpecialExpand(c: unknown): boolean {
  return c === EXPAND_COLUMN || (typeof c === "object" && c !== null && "__nui_expand_column" in c);
}
function isColumnGroup<T>(c: unknown): c is ColumnGroupType<T> {
  return typeof c === "object" && c !== null && "children" in c && Array.isArray((c as ColumnGroupType<T>).children);
}

function getMaxDepth<T>(cols: ColumnsType<T>): number {
  let max = 1;
  for (const c of cols) {
    if (isColumnGroup<T>(c)) {
      max = Math.max(max, 1 + getMaxDepth(c.children));
    }
  }
  return max;
}

function parseColWidth(w: number | string | undefined): ColWidthValue | undefined {
  if (w === undefined) return undefined;
  if (typeof w === "number") return w;
  const trimmed = w.trim();
  if (trimmed.endsWith("%")) {
    const num = parseFloat(trimmed);
    return Number.isFinite(num) ? (trimmed as `${number}%`) : undefined;
  }
  const n = toNumber(trimmed, NaN);
  return Number.isNaN(n) ? undefined : n;
}

function buildColumnsLayout<T>(
  rawCols: ColumnsType<T>,
  hasSelection: boolean,
  hasExpand: boolean,
  selWidth: ColWidthValue,
  expWidth: ColWidthValue,
): { headerRows: HeaderCell<T>[][]; leaves: InternalLeaf<T>[] } {
  const cols = [...rawCols];
  if (hasSelection && !cols.some(isSpecialSelection)) {
    cols.unshift(SELECTION_COLUMN);
  }
  if (hasExpand && !cols.some(isSpecialExpand)) {
    const insertAt = cols.some(isSpecialSelection) ? 1 : 0;
    cols.splice(insertAt, 0, EXPAND_COLUMN);
  }

  const maxDepth = getMaxDepth(cols);
  const headerRows: HeaderCell<T>[][] = Array.from({ length: maxDepth }, () => []);
  const leaves: InternalLeaf<T>[] = [];
  let leafIdx = 0;

  const visit = (list: ColumnsType<T>, depth: number) => {
    for (const c of list) {
      if (isSpecialSelection(c)) {
        const idx = leafIdx++;
        leaves.push({ kind: "selection", colKey: "__selection__", width: selWidth });
        headerRows[depth].push({
          kind: "selection",
          colKey: "__selection__",
          leafStart: idx,
          leafCount: 1,
          rowSpan: maxDepth - depth,
        });
      } else if (isSpecialExpand(c)) {
        const idx = leafIdx++;
        leaves.push({ kind: "expand", colKey: "__expand__", width: expWidth });
        headerRows[depth].push({
          kind: "expand",
          colKey: "__expand__",
          leafStart: idx,
          leafCount: 1,
          rowSpan: maxDepth - depth,
        });
      } else if (isColumnGroup<T>(c)) {
        const start = leafIdx;
        visit(c.children, depth + 1);
        const count = leafIdx - start;
        headerRows[depth].push({
          kind: "data",
          colKey: getColKey(c, start),
          col: c,
          title: c.title,
          leafStart: start,
          leafCount: Math.max(1, count),
          rowSpan: 1,
          fixed: c.fixed,
        });
      } else {
        const col = c as ColumnType<T>;
        const idx = leafIdx++;
        const ck = getColKey(col, idx);
        leaves.push({
          kind: "data",
          colKey: ck,
          col,
          width: parseColWidth(col.width),
          fixed: col.fixed,
        });
        headerRows[depth].push({
          kind: "data",
          colKey: ck,
          col,
          title: col.title,
          leafStart: idx,
          leafCount: 1,
          rowSpan: maxDepth - depth,
          fixed: col.fixed,
        });
      }
    }
  };

  visit(cols, 0);
  return { headerRows, leaves };
}

function TableCheckbox(props: {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  pointerEvents?: ViewStyle["pointerEvents"];
}) {
  const { token } = useToken();
  return (
    <View
      role="checkbox"
      disabled={props.disabled}
      accessibilityState={{ checked: props.indeterminate ? "mixed" : props.checked, disabled: props.disabled }}
      onPress={props.disabled || props.pointerEvents === "none" ? undefined : props.onPress}
      style={{
        width: 16,
        height: 16,
        borderRadius: token().borderRadiusSM - 2,
        borderWidth: 1,
        borderColor: props.disabled
          ? token().colorBorderDisabled
          : props.checked
            ? token().colorPrimary
            : token().colorBorder,
        backgroundColor: props.disabled
          ? token().colorBgContainerDisabled
          : props.checked
            ? token().colorPrimary
            : token().colorBgContainer,
        alignItems: "center",
        justifyContent: "center",
        cursor: props.disabled ? undefined : "pointer",
        pointerEvents: props.pointerEvents,
      }}
    >
      <If when={props.checked}>
        <Icon name="check" size={11} color={props.disabled ? token().colorTextDisabled : "#ffffff"} strokeWidth={2.5} />
      </If>
      <If when={!props.checked && Boolean(props.indeterminate)}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 1,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </View>
  );
}

function TableRadio(props: {
  checked: boolean;
  disabled?: boolean;
  onPress?: () => void;
  pointerEvents?: ViewStyle["pointerEvents"];
}) {
  const { token } = useToken();
  return (
    <View
      role="radio"
      disabled={props.disabled}
      accessibilityState={{ checked: props.checked, disabled: props.disabled }}
      onPress={props.disabled || props.pointerEvents === "none" ? undefined : props.onPress}
      style={{
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: props.disabled
          ? token().colorBorderDisabled
          : props.checked
            ? token().colorPrimary
            : token().colorBorder,
        backgroundColor: props.disabled ? token().colorBgContainerDisabled : token().colorBgContainer,
        alignItems: "center",
        justifyContent: "center",
        cursor: props.disabled ? undefined : "pointer",
        pointerEvents: props.pointerEvents,
      }}
    >
      <If when={props.checked}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Table component
// ---------------------------------------------------------------------------
function TableComponent<RecordType extends Record<string, unknown> = Record<string, unknown>>(
  props: TableProps<RecordType>,
): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const locale = useLocale();

  const semantic = () => resolveSemantic(props, props.classes, props.styles);
  const tableSize = () => normalizeSize(props.size ?? cfg.componentSize() ?? "large");
  const bordered = () => Boolean(props.bordered);
  const showHeader = () => props.showHeader !== false;
  const isLoading = () =>
    typeof props.loading === "object" ? props.loading.spinning !== false : Boolean(props.loading);

  const cellPad = (): ViewStyle => {
    const s = tableSize();
    if (s === "small") return { paddingVertical: 8, paddingHorizontal: 8 };
    if (s === "middle") return { paddingVertical: 12, paddingHorizontal: 8 };
    return { paddingVertical: 16, paddingHorizontal: 16 };
  };

  const getRowKey = (record: RecordType, index: number): Key => {
    if (typeof props.rowKey === "function") return props.rowKey(record, index);
    if (typeof props.rowKey === "string") {
      const val = record[props.rowKey];
      if (val !== undefined && val !== null) return val as Key;
    }
    if (record.key !== undefined && record.key !== null) return record.key as Key;
    return index;
  };

  // Sort state
  const innerSort = signal<{ colKey: string | null; order: SortOrder }>({ colKey: null, order: null });
  const innerFilters = signal<Record<string, FilterValue | null>>({});
  const openFilterCol = signal<string | null>(null);
  const draftFilterKeys = signal<Key[]>([]);
  const filterSearchText = signal("");
  const filterAnchorRefs = new Map<string, ViewRef | null>();
  const selectionMenuOpen = signal(false);
  const selectionAnchorRef = signal<ViewRef | null>(null);
  const pageSizeMenuOpen = signal(false);
  const pageSizeAnchorRef = signal<ViewRef | null>(null);

  const data = () => props.dataSource ?? [];
  const rawCols = () => props.columns ?? [];

  const hasSelection = () => Boolean(props.rowSelection);
  const childrenColName = () => props.expandable?.childrenColumnName ?? "children";
  const hasTreeChildren = () => data().some((r) => Array.isArray(r[childrenColName()]) && (r[childrenColName()] as unknown[]).length > 0);
  const hasExpand = () => Boolean(props.expandable?.expandedRowRender || hasTreeChildren());

  const layout = () =>
    buildColumnsLayout<RecordType>(
      rawCols(),
      hasSelection(),
      hasExpand(),
      parseColWidth(props.rowSelection?.columnWidth) ?? (props.rowSelection?.selections ? 52 : 40),
      parseColWidth(props.expandable?.columnWidth) ?? 40,
    );

  // Selected row keys
  const [selectedRowKeys, setSelectedRowKeys] = useMergedState<Key[]>([], {
    value: () => props.rowSelection?.selectedRowKeys,
    defaultValue: () => props.rowSelection?.defaultSelectedRowKeys,
  });

  // Expanded row keys
  const [expandedRowKeys, setExpandedRowKeys] = useMergedState<Key[]>(
    () => {
      if (props.expandable?.defaultExpandAllRows) {
        return data().map((r, i) => getRowKey(r, i));
      }
      return props.expandable?.defaultExpandedRowKeys ?? [];
    },
    {
      value: () => props.expandable?.expandedRowKeys,
      defaultValue: () => props.expandable?.defaultExpandedRowKeys,
    },
  );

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

  // Active sorter (controlled column.sortOrder wins over internal state)
  const activeSort = (): { col?: ColumnType<RecordType>; colKey: string | null; order: SortOrder } => {
    for (const leaf of layout().leaves) {
      if (leaf.kind === "data" && leaf.col && leaf.col.sortOrder !== undefined && leaf.col.sortOrder !== null) {
        return { col: leaf.col, colKey: leaf.colKey, order: leaf.col.sortOrder };
      }
    }
    const cur = innerSort();
    if (cur.colKey && cur.order) {
      const leaf = layout().leaves.find((l) => l.colKey === cur.colKey);
      return { col: leaf?.col, colKey: cur.colKey, order: cur.order };
    }
    for (const leaf of layout().leaves) {
      if (leaf.kind === "data" && leaf.col && leaf.col.defaultSortOrder) {
        return { col: leaf.col, colKey: leaf.colKey, order: leaf.col.defaultSortOrder };
      }
    }
    return { colKey: null, order: null };
  };

  // Active filters
  const activeFilters = (): Record<string, FilterValue | null> => {
    const out: Record<string, FilterValue | null> = { ...innerFilters() };
    for (const leaf of layout().leaves) {
      if (leaf.kind === "data" && leaf.col && leaf.col.filteredValue !== undefined) {
        out[leaf.colKey] = leaf.col.filteredValue;
      }
    }
    return out;
  };

  // Filter + Sort pipeline
  const processedData = (): RecordType[] => {
    let list = [...data()];
    const filters = activeFilters();
    for (const leaf of layout().leaves) {
      if (leaf.kind !== "data" || !leaf.col || !leaf.col.onFilter) continue;
      const vals = filters[leaf.colKey];
      if (vals && vals.length > 0) {
        list = list.filter((rec) => vals.some((v) => leaf.col!.onFilter!(v, rec)));
      }
    }

    const s = activeSort();
    if (s.col && s.order && s.col.sorter) {
      const cmp =
        typeof s.col.sorter === "function"
          ? s.col.sorter
          : typeof s.col.sorter === "object"
            ? s.col.sorter.compare
            : undefined;
      if (cmp) {
        list.sort((a, b) => (s.order === "ascend" ? cmp(a, b, s.order) : -cmp(a, b, s.order)));
      }
    }
    return list;
  };

  const totalCount = () => pagCfg()?.total ?? processedData().length;
  const pageSize = () => Math.max(1, innerPageSize());
  const totalPages = () => Math.max(1, Math.ceil(totalCount() / pageSize()));
  const currentPage = () => Math.min(Math.max(1, innerPage()), totalPages());

  const pagedRows = (): RecordType[] => {
    const p = pagCfg();
    const all = processedData();
    if (!p) return all;
    if (p.total !== undefined && p.total > all.length) return all; // server-side pagination
    const start = (currentPage() - 1) * pageSize();
    return all.slice(start, start + pageSize());
  };

  // Flatten rows when tree children exist
  const displayEntries = (): Array<{ record: RecordType; key: Key; index: number; indent: number; hasChildren: boolean }> => {
    const out: Array<{ record: RecordType; key: Key; index: number; indent: number; hasChildren: boolean }> = [];
    const expSet = new Set(expandedRowKeys());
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
  };

  const emitChange = (
    action: "paginate" | "sort" | "filter",
    nextPage = currentPage(),
    nextPageSize = pageSize(),
    nextFilters = activeFilters(),
    nextSort = activeSort(),
  ) => {
    props.onChange?.(
      { ...(pagCfg() ?? {}), current: nextPage, pageSize: nextPageSize, total: totalCount() },
      nextFilters,
      {
        column: nextSort.col,
        order: nextSort.order,
        field: nextSort.col?.dataIndex,
        columnKey: nextSort.colKey ?? undefined,
      },
      { currentDataSource: processedData(), action },
    );
  };

  const toggleSort = (col: ColumnType<RecordType>, colKey: string) => {
    if (!col.sorter) return;
    const dirs = col.sortDirections ?? props.sortDirections ?? ["ascend", "descend"];
    const cur = activeSort();
    const curOrder: SortOrder = cur.colKey === colKey ? cur.order : null;
    let nextOrder: SortOrder;
    if (!curOrder) nextOrder = dirs[0] ?? "ascend";
    else {
      const idx = dirs.indexOf(curOrder);
      nextOrder = idx >= 0 && idx < dirs.length - 1 ? dirs[idx + 1] : null;
    }
    innerSort.set({ colKey: nextOrder ? colKey : null, order: nextOrder });
    emitChange("sort", currentPage(), pageSize(), activeFilters(), { col, colKey: nextOrder ? colKey : null, order: nextOrder });
  };

  const updateSelection = (
    nextKeys: Key[],
    infoType: "all" | "none" | "invert" | "single" | "multiple",
    toggledRecord?: RecordType,
    toggledSelected?: boolean,
  ) => {
    setSelectedRowKeys(nextKeys);
    const keySet = new Set(nextKeys);
    const selectedRows = data().filter((r, i) => keySet.has(getRowKey(r, i)));
    if (toggledRecord !== undefined && toggledSelected !== undefined) {
      props.rowSelection?.onSelect?.(toggledRecord, toggledSelected, selectedRows);
    }
    props.rowSelection?.onChange?.(nextKeys, selectedRows, { type: infoType });
  };

  const selectableCurrentKeys = () => {
    const sel = props.rowSelection;
    return pagedRows()
      .map((rec, i) => ({ rec, key: getRowKey(rec, i), dis: Boolean(sel?.getCheckboxProps?.(rec)?.disabled) }))
      .filter((x) => !x.dis)
      .map((x) => x.key);
  };

  const toggleExpandRow = (record: RecordType, key: Key) => {
    const isExp = expandedRowKeys().includes(key);
    const next = isExp ? expandedRowKeys().filter((k) => k !== key) : [...expandedRowKeys(), key];
    setExpandedRowKeys(next);
    props.expandable?.onExpand?.(!isExp, record);
    props.expandable?.onExpandedRowsChange?.(next);
  };

  const headerTextStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    fontWeight: "600",
    color: token().colorTextHeading,
  });

  const cellTextStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    color: token().colorText,
  });

  const leafWidthStyle = (leaf: InternalLeaf<RecordType>): ViewStyle => {
    if (leaf.width !== undefined) return { width: leaf.width, flexShrink: 0 };
    return { flex: 1, minWidth: leaf.col?.minWidth ?? 80 };
  };

  const groupWidthStyle = (cell: HeaderCell<RecordType>): ViewStyle => {
    const leaves = layout().leaves.slice(cell.leafStart, cell.leafStart + cell.leafCount);
    if (leaves.length > 0 && leaves.every((l) => typeof l.width === "number")) {
      const totalW = leaves.reduce((acc, l) => acc + (l.width as number), 0);
      return { width: totalW, flexShrink: 0 };
    }
    if (leaves.length > 0 && leaves.every((l) => typeof l.width === "string" && l.width.endsWith("%"))) {
      const totalPct = leaves.reduce((acc, l) => acc + parseFloat(l.width as string), 0);
      return { width: `${totalPct}%` as `${number}%`, flexShrink: 0 };
    }
    return { flex: cell.leafCount, minWidth: cell.leafCount * 80 };
  };

  const leafWidthsList = () => layout().leaves.map((l) => l.width);

  const alignItemsFor = (align?: "left" | "center" | "right"): ViewStyle["alignItems"] =>
    align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";

  const getPaginationJustify = (pos?: string): ViewStyle["justifyContent"] => {
    if (!pos) return "flex-end";
    if (pos.endsWith("Start") || pos.endsWith("Left")) return "flex-start";
    if (pos.endsWith("Center")) return "center";
    return "flex-end";
  };

  const renderPaginationBar = (placement?: string) => {
    const p = () => pagCfg();
    const cur = () => currentPage();
    const total = () => totalPages();
    const startIdx = () => (totalCount() === 0 ? 0 : (cur() - 1) * pageSize() + 1);
    const endIdx = () => Math.min(totalCount(), cur() * pageSize());

    const pageItems = (): Array<number | "..."> => {
      const t = total();
      const c = cur();
      const items: Array<number | "..."> = [];
      if (t <= 7) {
        for (let i = 1; i <= t; i += 1) items.push(i);
      } else {
        items.push(1);
        if (c > 3) items.push("...");
        const lo = Math.max(2, c - 1);
        const hi = Math.min(t - 1, c + 1);
        for (let i = lo; i <= hi; i += 1) items.push(i);
        if (c < t - 2) items.push("...");
        items.push(t);
      }
      return items;
    };

    const goPage = (next: number) => {
      const clamped = Math.min(Math.max(1, next), total());
      if (clamped === cur()) return;
      setInnerPage(clamped);
      p()?.onChange?.(clamped, pageSize());
      emitChange("paginate", clamped, pageSize());
    };

    const opts = () => (p()?.pageSizeOptions ?? [10, 20, 50, 100]).map((o) => Number(o));

    return (
      <If when={Boolean(p()) && !(p()?.hideOnSinglePage && totalCount() <= pageSize())}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: getPaginationJustify(placement),
            flexWrap: "wrap",
            gap: 8,
            paddingVertical: 14,
          }}
        >
          <If when={Boolean(p()?.showTotal)}>
            <View style={{ marginRight: 4 }}>
              {() =>
                renderNode(p()?.showTotal?.(totalCount(), [startIdx(), endIdx()]), {
                  fontSize: token().fontSize,
                  color: token().colorText,
                })
              }
            </View>
          </If>

          <View
            role="button"
            disabled={cur() <= 1}
            onPress={cur() <= 1 ? undefined : () => goPage(cur() - 1)}
            style={{
              minWidth: 28,
              height: 28,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: token().borderRadiusSM,
              opacity: cur() <= 1 ? 0.35 : 1,
              cursor: cur() <= 1 ? undefined : "pointer",
            }}
          >
            <Icon name="left" size={12} color={token().colorText} />
          </View>

          <If
            when={!p()?.simple}
            else={
              <Text style={{ fontSize: token().fontSize, color: token().colorText, paddingHorizontal: 6 }}>
                {`${cur()} / ${total()}`}
              </Text>
            }
          >
            <Each of={pageItems()} key={(it, idx) => `${it}-${idx}`}>
              {(it) =>
                it() === "..." ? (
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextTertiary, paddingHorizontal: 4 }}>
                    •••
                  </Text>
                ) : (
                  <View
                    role="button"
                    onPress={() => goPage(it() as number)}
                    hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                    style={{
                      minWidth: 28,
                      height: 28,
                      paddingHorizontal: 6,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: token().borderRadiusSM,
                      borderWidth: cur() === it() ? 1 : 0,
                      borderColor: token().colorPrimary,
                      backgroundColor: cur() === it() ? token().colorBgContainer : "transparent",
                      cursor: "pointer",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: token().fontSize,
                        color: cur() === it() ? token().colorPrimary : token().colorText,
                        fontWeight: cur() === it() ? "600" : "400",
                      }}
                    >
                      {String(it())}
                    </Text>
                  </View>
                )
              }
            </Each>
          </If>

          <View
            role="button"
            disabled={cur() >= total()}
            onPress={cur() >= total() ? undefined : () => goPage(cur() + 1)}
            style={{
              minWidth: 28,
              height: 28,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: token().borderRadiusSM,
              opacity: cur() >= total() ? 0.35 : 1,
              cursor: cur() >= total() ? undefined : "pointer",
            }}
          >
            <Icon name="right" size={12} color={token().colorText} />
          </View>

          <If when={Boolean(p()?.showSizeChanger)}>
            <View>
              <View
                ref={(el) => pageSizeAnchorRef.set(el)}
                role="button"
                onPress={() => pageSizeMenuOpen.set(!pageSizeMenuOpen())}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  height: 28,
                  paddingHorizontal: 8,
                  borderRadius: token().borderRadiusSM,
                  borderWidth: 1,
                  borderColor: token().colorBorder,
                  backgroundColor: token().colorBgContainer,
                  cursor: "pointer",
                }}
              >
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
                  {`${pageSize()} ${locale().Pagination.items_per_page}`}
                </Text>
                <Icon name="down" size={10} color={token().colorTextTertiary} />
              </View>
              <PopupOverlay
                open={pageSizeMenuOpen()}
                anchor={pageSizeAnchorRef()}
                placement="topRight"
                onPressOutside={() => pageSizeMenuOpen.set(false)}
                onCancel={() => pageSizeMenuOpen.set(false)}
              >
                <View
                  style={{
                    minWidth: 100,
                    padding: 4,
                    borderRadius: token().borderRadiusLG,
                    backgroundColor: token().colorBgElevated,
                    boxShadow: token().boxShadowSecondary,
                    borderWidth: token().isDark ? 1 : 0,
                    borderColor: token().colorBorderSecondary,
                  }}
                >
                  <Each of={opts()} key={(o) => o}>
                    {(sz) => (
                      <View
                        role="option"
                        onPress={() => {
                          setInnerPageSize(sz());
                          setInnerPage(1);
                          pageSizeMenuOpen.set(false);
                          p()?.onShowSizeChange?.(1, sz());
                          p()?.onChange?.(1, sz());
                          emitChange("paginate", 1, sz());
                        }}
                        hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: token().borderRadiusSM,
                          backgroundColor: pageSize() === sz() ? token().controlItemBgActive : "transparent",
                          cursor: "pointer",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: token().fontSizeSM,
                            color: pageSize() === sz() ? token().colorPrimary : token().colorText,
                          }}
                        >
                          {`${sz()} ${locale().Pagination.items_per_page}`}
                        </Text>
                      </View>
                    )}
                  </Each>
                </View>
              </PopupOverlay>
            </View>
          </If>
        </View>
      </If>
    );
  };

  const renderTableGrid = () => {
    const headerBg = () => (token().isDark ? token().colorFillAlter : token().colorFillAlter);
    const minTableW = () =>
      typeof props.scroll?.x === "number" ? props.scroll.x : undefined;

    const renderBody = () => (
      <View class={semantic().classes.body} style={semantic().styles.body}>
        <If
          when={displayEntries().length > 0}
          else={
            <View
              style={{
                paddingVertical: 36,
                alignItems: "center",
                justifyContent: "center",
                borderBottomWidth: 1,
                borderRightWidth: bordered() ? 1 : 0,
                borderColor: token().colorBorderSecondary,
              }}
            >
              <If
                when={props.emptyText !== undefined}
                else={
                  <View style={{ alignItems: "center", gap: 6 }}>
                    <Icon name="inbox" size={32} color={token().colorTextQuaternary} />
                    <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                      {locale().Table.emptyText}
                    </Text>
                  </View>
                }
              >
                {renderNode(props.emptyText, { fontSize: token().fontSize, color: token().colorTextDescription })}
              </If>
            </View>
          }
        >
          <Each of={displayEntries()} key={(entry) => entry.key}>
            {(entry) => {
              const isSelected = () => selectedRowKeys().includes(entry().key);
              const isExpanded = () => expandedRowKeys().includes(entry().key);
              const canExpand = () => {
                if (entry().hasChildren) return true;
                if (!props.expandable?.expandedRowRender) return false;
                return props.expandable.rowExpandable ? props.expandable.rowExpandable(entry().record) : true;
              };
              const rowProps = () => props.onRow?.(entry().record, entry().index) ?? {};
              const extraRowClass = () =>
                typeof props.rowClassName === "function"
                  ? props.rowClassName(entry().record, entry().index)
                  : props.rowClassName;

              return (
                <View>
                  <View
                    class={extraRowClass()}
                    onPress={() => {
                      if (props.expandable?.expandRowByClick && canExpand()) {
                        toggleExpandRow(entry().record, entry().key);
                      }
                      rowProps().onPress?.();
                      rowProps().onClick?.();
                    }}
                    hoverStyle={{
                      backgroundColor: isSelected() ? token().colorPrimaryBgHover : token().controlItemBgHover,
                    }}
                    style={mergeStyles(
                      {
                        flexDirection: "row",
                        alignItems: "stretch",
                        backgroundColor: isSelected() ? token().colorPrimaryBg : token().colorBgContainer,
                        borderBottomWidth: 1,
                        borderColor: token().colorBorderSecondary,
                      },
                      rowProps().style,
                    )}
                  >
                    <Each of={layout().leaves} key={(l) => l.colKey}>
                      {(leaf, leafIdx) => {
                        const cbDisabled = () =>
                          Boolean(props.rowSelection?.getCheckboxProps?.(entry().record)?.disabled);

                        return (
                          <View
                            class={leaf().col?.class}
                            style={mergeStyles(
                              {
                                justifyContent: "center",
                                alignItems:
                                  leaf().kind === "selection" || leaf().kind === "expand"
                                    ? "center"
                                    : alignItemsFor(leaf().col?.align),
                                borderRightWidth: bordered() ? 1 : 0,
                                borderColor: token().colorBorderSecondary,
                                overflow: leaf().col?.ellipsis ? "hidden" : undefined,
                              },
                              cellPad(),
                              leafWidthStyle(leaf()),
                              leaf().col?.cellStyle,
                            )}
                          >
                            <If when={leaf().kind === "selection"}>
                              {(props.rowSelection?.type ?? "checkbox") === "radio" ? (
                                <TableRadio
                                  checked={isSelected()}
                                  disabled={cbDisabled()}
                                  onPress={() => updateSelection([entry().key], "single", entry().record, true)}
                                />
                              ) : (
                                <TableCheckbox
                                  checked={isSelected()}
                                  disabled={cbDisabled()}
                                  onPress={() => {
                                    const prev = selectedRowKeys();
                                    const nextVal = !isSelected();
                                    const next = nextVal
                                      ? [...prev, entry().key]
                                      : prev.filter((k) => k !== entry().key);
                                    updateSelection(next, "multiple", entry().record, nextVal);
                                  }}
                                />
                              )}
                            </If>

                            <If when={leaf().kind === "expand"}>
                              <If when={canExpand()}>
                                <If
                                  when={props.expandable?.expandIcon}
                                  else={
                                    <View
                                      role="button"
                                      onPress={() => toggleExpandRow(entry().record, entry().key)}
                                      style={{
                                        width: 18,
                                        height: 18,
                                        borderRadius: 3,
                                        borderWidth: 1,
                                        borderColor: token().colorBorderSecondary,
                                        backgroundColor: token().colorBgContainer,
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                      }}
                                    >
                                      <Icon
                                        name={isExpanded() ? "minus" : "plus"}
                                        size={10}
                                        color={token().colorTextSecondary}
                                      />
                                    </View>
                                  }
                                >
                                  {(fn) =>
                                    renderNode(
                                      fn()({
                                        expanded: isExpanded(),
                                        record: entry().record,
                                        expandable: canExpand(),
                                        onExpand: () => toggleExpandRow(entry().record, entry().key),
                                      }),
                                    )
                                  }
                                </If>
                              </If>
                            </If>

                            <If when={leaf().kind === "data" && leaf().col}>
                              {() => {
                                const col = leaf().col!;
                                const val = getByDataIndex(entry().record, col.dataIndex);
                                const rendered = col.customRender
                                  ? col.customRender({ text: val, value: val, record: entry().record, index: entry().index, column: col })
                                  : col.render
                                    ? col.render(val, entry().record, entry().index)
                                    : val !== undefined && val !== null
                                      ? String(val)
                                      : "";
                                const isFirstDataCol = leafIdx() === (hasSelection() ? 1 : 0) + (hasExpand() ? 1 : 0);
                                return (
                                  <View
                                    style={{
                                      flexDirection: "row",
                                      alignItems: "center",
                                      paddingLeft: isFirstDataCol && entry().indent > 0 ? entry().indent * 18 : 0,
                                      maxWidth: "100%",
                                    }}
                                  >
                                    {col.ellipsis && (typeof rendered === "string" || typeof rendered === "number") ? (
                                      <Text style={mergeStyles(cellTextStyle(), { numberOfLines: 1, textOverflow: "ellipsis" })}>
                                        {String(rendered)}
                                      </Text>
                                    ) : (
                                      renderNode(rendered, cellTextStyle())
                                    )}
                                  </View>
                                );
                              }}
                            </If>
                          </View>
                        );
                      }}
                    </Each>
                  </View>

                  {/* Expanded row content */}
                  <If when={isExpanded() && Boolean(props.expandable?.expandedRowRender)}>
                    <View
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        backgroundColor: token().colorFillAlter,
                        borderBottomWidth: 1,
                        borderRightWidth: bordered() ? 1 : 0,
                        borderColor: token().colorBorderSecondary,
                      }}
                    >
                      {renderNode(
                        props.expandable!.expandedRowRender!(entry().record, entry().index, entry().indent, true),
                        cellTextStyle(),
                      )}
                    </View>
                  </If>
                </View>
              );
            }}
          </Each>
        </If>
      </View>
    );

    const tableCore = (
      <View
        style={{
          minWidth: minTableW(),
          width: minTableW() ? undefined : "100%",
          borderTopWidth: bordered() ? 1 : 0,
          borderLeftWidth: bordered() ? 1 : 0,
          borderColor: token().colorBorderSecondary,
        }}
      >
        {/* Header */}
        <If when={showHeader()}>
          <View
            class={semantic().classes.header}
            style={mergeStyles(
              {
                backgroundColor: headerBg(),
                borderBottomWidth: 1,
                borderColor: token().colorBorderSecondary,
                position: props.sticky ? "sticky" : "relative",
                top: props.sticky ? 0 : undefined,
                zIndex: props.sticky ? 2 : undefined,
              },
              semantic().styles.header,
            )}
          >
            <Each of={layout().headerRows} key={(_, rIdx) => rIdx}>
              {(hRow, rIdx) => (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "stretch",
                    borderTopWidth: rIdx() > 0 && bordered() ? 1 : 0,
                    borderColor: token().colorBorderSecondary,
                  }}
                >
                  <Each of={hRow()} key={(hc) => `${hc.colKey}-${rIdx()}`}>
                    {(hc) => {
                      const isSelCol = () => hc().kind === "selection";
                      const isExpCol = () => hc().kind === "expand";
                      const col = () => hc().col;
                      const isSorted = () => activeSort().colKey === hc().colKey;
                      const curOrder = () => (isSorted() ? activeSort().order : null);
                      const hasFilters = () => Boolean(col()?.filters?.length || col()?.filterDropdown);
                      const isFiltered = () => {
                        const fv = activeFilters()[hc().colKey];
                        return Boolean(fv && fv.length > 0);
                      };

                      const allPageKeys = () => selectableCurrentKeys();
                      const allChecked = () => {
                        const ks = allPageKeys();
                        return ks.length > 0 && ks.every((k) => selectedRowKeys().includes(k));
                      };
                      const someChecked = () => {
                        const ks = allPageKeys();
                        return ks.some((k) => selectedRowKeys().includes(k)) && !allChecked();
                      };

                      const selectionDropdownItems = (): SelectionItem[] => {
                        const raw = props.rowSelection?.selections;
                        if (!raw) return [];
                        const list: SelectionItemEntry[] =
                          raw === true ? [SELECTION_ALL, SELECTION_INVERT, SELECTION_NONE] : raw;
                        return list.map((item) => {
                          if (item === SELECTION_ALL) {
                            return {
                              key: "all",
                              text: locale().Table.selectionAll,
                              onSelect: () => updateSelection(selectableCurrentKeys(), "all"),
                            };
                          }
                          if (item === SELECTION_INVERT) {
                            return {
                              key: "invert",
                              text: locale().Table.selectInvert,
                              onSelect: () => {
                                const curSet = new Set(selectedRowKeys());
                                const inv = selectableCurrentKeys().filter((k) => !curSet.has(k));
                                updateSelection(inv, "invert");
                              },
                            };
                          }
                          if (item === SELECTION_NONE) {
                            return {
                              key: "none",
                              text: locale().Table.selectNone,
                              onSelect: () => updateSelection([], "none"),
                            };
                          }
                          return item;
                        });
                      };

                      return (
                        <View
                          class={col()?.class}
                          hoverStyle={col()?.sorter ? { backgroundColor: token().colorFillSecondary } : undefined}
                          style={mergeStyles(
                            {
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent:
                                col()?.align === "center"
                                  ? "center"
                                  : col()?.align === "right"
                                    ? "flex-end"
                                    : isSelCol() || isExpCol()
                                      ? "center"
                                      : "space-between",
                              borderRightWidth: bordered() ? 1 : 0,
                              borderColor: token().colorBorderSecondary,
                              gap: 6,
                            },
                            cellPad(),
                            groupWidthStyle(hc()),
                            col()?.headerStyle,
                          )}
                        >
                          <If when={isSelCol()}>
                            <If
                              when={props.rowSelection?.columnTitle !== undefined}
                              else={
                                <If when={(props.rowSelection?.type ?? "checkbox") === "checkbox" && !props.rowSelection?.hideSelectAll}>
                                  <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                                    <TableCheckbox
                                      checked={allChecked()}
                                      indeterminate={someChecked()}
                                      onPress={() => {
                                        const ks = allPageKeys();
                                        updateSelection(allChecked() ? [] : ks, allChecked() ? "none" : "all");
                                      }}
                                    />
                                    <If when={Boolean(props.rowSelection?.selections)}>
                                      <View
                                        ref={(el) => selectionAnchorRef.set(el)}
                                        role="button"
                                        onPress={() => selectionMenuOpen.set(!selectionMenuOpen())}
                                        style={{ padding: 2, cursor: "pointer" }}
                                      >
                                        <Icon name="down" size={10} color={token().colorTextTertiary} />
                                      </View>
                                      <PopupOverlay
                                        open={selectionMenuOpen()}
                                        anchor={selectionAnchorRef()}
                                        placement="bottomLeft"
                                        onPressOutside={() => selectionMenuOpen.set(false)}
                                        onCancel={() => selectionMenuOpen.set(false)}
                                      >
                                        <View
                                          style={{
                                            minWidth: 140,
                                            padding: 4,
                                            borderRadius: token().borderRadiusLG,
                                            backgroundColor: token().colorBgElevated,
                                            boxShadow: token().boxShadowSecondary,
                                          }}
                                        >
                                          <Each of={selectionDropdownItems()} key={(si) => si.key}>
                                            {(si) => (
                                              <View
                                                role="menuitem"
                                                onPress={() => {
                                                  selectionMenuOpen.set(false);
                                                  si().onSelect?.(selectedRowKeys());
                                                }}
                                                hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                                                style={{
                                                  paddingHorizontal: 10,
                                                  paddingVertical: 6,
                                                  borderRadius: token().borderRadiusSM,
                                                  cursor: "pointer",
                                                }}
                                              >
                                                {renderNode(si().text, { fontSize: token().fontSize, color: token().colorText })}
                                              </View>
                                            )}
                                          </Each>
                                        </View>
                                      </PopupOverlay>
                                    </If>
                                  </View>
                                </If>
                              }
                            >
                              {renderNode(props.rowSelection?.columnTitle, headerTextStyle())}
                            </If>
                          </If>

                          <If when={!isSelCol() && !isExpCol()}>
                            <View
                              onPress={col()?.sorter ? () => toggleSort(col()!, hc().colKey) : undefined}
                              style={{
                                flex: 1,
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent:
                                  col()?.align === "center"
                                    ? "center"
                                    : col()?.align === "right"
                                      ? "flex-end"
                                      : "space-between",
                                gap: 4,
                                flexShrink: 1,
                                cursor: col()?.sorter ? "pointer" : undefined,
                              }}
                            >
                              <View style={{ flexShrink: 1 }}>
                                {(() => {
                                  const t = hc().title;
                                  return typeof t === "function"
                                    ? renderNode(
                                        (t as (p: { sortOrder?: SortOrder }) => JSX.Element)({ sortOrder: curOrder() }),
                                        headerTextStyle(),
                                      )
                                    : renderNode(t as JSX.Element, headerTextStyle());
                                })()}
                              </View>
                              <If when={Boolean(col()?.sorter)}>
                                <View style={{ flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                  <Icon
                                    name="caret-up"
                                    size={9}
                                    color={curOrder() === "ascend" ? token().colorPrimary : token().colorTextQuaternary}
                                  />
                                  <Icon
                                    name="caret-down"
                                    size={9}
                                    color={curOrder() === "descend" ? token().colorPrimary : token().colorTextQuaternary}
                                    style={{ marginTop: -3 }}
                                  />
                                </View>
                              </If>
                            </View>

                            <If when={hasFilters()}>
                              <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 0 }}>
                                <View
                                  ref={(el) => {
                                    filterAnchorRefs.set(hc().colKey, el);
                                  }}
                                  role="button"
                                  onPress={() => {
                                    if (openFilterCol() === hc().colKey) {
                                      openFilterCol.set(null);
                                    } else {
                                      draftFilterKeys.set((activeFilters()[hc().colKey] ?? []) as Key[]);
                                      filterSearchText.set("");
                                      openFilterCol.set(hc().colKey);
                                    }
                                  }}
                                  style={{ padding: 2, cursor: "pointer" }}
                                >
                                  <Icon
                                    name="filter"
                                    size={12}
                                    color={isFiltered() ? token().colorPrimary : token().colorTextQuaternary}
                                  />
                                </View>

                                  <PopupOverlay
                                    open={openFilterCol() === hc().colKey}
                                    anchor={filterAnchorRefs.get(hc().colKey) ?? undefined}
                                    placement="bottomRight"
                                    onPressOutside={() => openFilterCol.set(null)}
                                    onCancel={() => openFilterCol.set(null)}
                                  >
                                    <View
                                      style={{
                                        minWidth: 168,
                                        borderRadius: token().borderRadiusLG,
                                        backgroundColor: token().colorBgElevated,
                                        boxShadow: token().boxShadowSecondary,
                                        borderWidth: token().isDark ? 1 : 0,
                                        borderColor: token().colorBorderSecondary,
                                        overflow: "hidden",
                                      }}
                                    >
                                      <If
                                        when={typeof col()?.filterDropdown === "function"}
                                        else={
                                          <>
                                            <If when={Boolean(col()?.filterSearch)}>
                                              <View style={{ padding: 8, borderBottomWidth: 1, borderColor: token().colorSplit }}>
                                                <BaseInput
                                                  value={filterSearchText()}
                                                  placeholder={locale().Table.filterSearchPlaceholder}
                                                  onChange={(e) => filterSearchText.set(e.value)}
                                                  style={{
                                                    height: 28,
                                                    paddingHorizontal: 8,
                                                    fontSize: token().fontSizeSM,
                                                    borderRadius: token().borderRadiusSM,
                                                    borderWidth: 1,
                                                    borderColor: token().colorBorder,
                                                    color: token().colorText,
                                                    backgroundColor: token().colorBgContainer,
                                                  }}
                                                />
                                              </View>
                                            </If>
                                            <Scroll style={{ maxHeight: 200 }}>
                                              <View style={{ padding: 4 }}>
                                                <Each
                                                  of={(col()?.filters ?? []).filter((f) => {
                                                    const q = filterSearchText().trim().toLowerCase();
                                                    if (!q) return true;
                                                    if (typeof col()?.filterSearch === "function") {
                                                      return (col()!.filterSearch as (s: string, it: ColumnFilterItem) => boolean)(q, f);
                                                    }
                                                    return String(f.text ?? "").toLowerCase().includes(q) || String(f.value).toLowerCase().includes(q);
                                                  })}
                                                  key={(f) => String(f.value)}
                                                >
                                                  {(f) => {
                                                    const checked = () => draftFilterKeys().includes(f().value as Key);
                                                    const multiple = () => col()?.filterMultiple !== false;
                                                    return (
                                                      <View
                                                        role="menuitem"
                                                        onPress={() => {
                                                          const v = f().value as Key;
                                                          if (multiple()) {
                                                            draftFilterKeys.update((prev) =>
                                                              prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
                                                            );
                                                          } else {
                                                            draftFilterKeys.set(checked() ? [] : [v]);
                                                          }
                                                        }}
                                                        hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                                                        style={{
                                                          flexDirection: "row",
                                                          alignItems: "center",
                                                          gap: 8,
                                                          paddingHorizontal: 8,
                                                          paddingVertical: 6,
                                                          borderRadius: token().borderRadiusSM,
                                                          cursor: "pointer",
                                                        }}
                                                      >
                                                        <If
                                                          when={multiple()}
                                                          else={<TableRadio checked={checked()} pointerEvents="none" />}
                                                        >
                                                          <TableCheckbox checked={checked()} pointerEvents="none" />
                                                        </If>
                                                        {renderNode(f().text, { fontSize: token().fontSize, color: token().colorText })}
                                                      </View>
                                                    );
                                                  }}
                                                </Each>
                                              </View>
                                            </Scroll>
                                            <View
                                              style={{
                                                flexDirection: "row",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                padding: 8,
                                                borderTopWidth: 1,
                                                borderColor: token().colorSplit,
                                              }}
                                            >
                                              <View
                                                role="button"
                                                onPress={() => {
                                                  draftFilterKeys.set([]);
                                                  const nextF = { ...activeFilters(), [hc().colKey]: null };
                                                  innerFilters.set(nextF);
                                                  openFilterCol.set(null);
                                                  emitChange("filter", 1, pageSize(), nextF);
                                                }}
                                                style={{ cursor: "pointer", paddingHorizontal: 4 }}
                                              >
                                                <Text
                                                  style={{
                                                    fontSize: token().fontSizeSM,
                                                    color: draftFilterKeys().length > 0 ? token().colorPrimary : token().colorTextDisabled,
                                                  }}
                                                >
                                                  {locale().Table.filterReset}
                                                </Text>
                                              </View>
                                              <View
                                                role="button"
                                                onPress={() => {
                                                  const vals = draftFilterKeys();
                                                  const nextF = { ...activeFilters(), [hc().colKey]: vals.length > 0 ? vals : null };
                                                  innerFilters.set(nextF);
                                                  setInnerPage(1);
                                                  openFilterCol.set(null);
                                                  emitChange("filter", 1, pageSize(), nextF);
                                                }}
                                                style={{
                                                  paddingHorizontal: 10,
                                                  paddingVertical: 3,
                                                  borderRadius: token().borderRadiusSM,
                                                  backgroundColor: token().colorPrimary,
                                                  cursor: "pointer",
                                                }}
                                              >
                                                <Text style={{ fontSize: token().fontSizeSM, color: "#ffffff" }}>
                                                  {locale().Table.filterConfirm}
                                                </Text>
                                              </View>
                                            </View>
                                          </>
                                        }
                                      >
                                        {renderNode(
                                          (col()!.filterDropdown as Function)({
                                            selectedKeys: draftFilterKeys(),
                                            setSelectedKeys: (ks: Key[]) => draftFilterKeys.set(ks),
                                            confirm: () => {
                                              const vals = draftFilterKeys();
                                              const nextF = { ...activeFilters(), [hc().colKey]: vals.length > 0 ? vals : null };
                                              innerFilters.set(nextF);
                                              openFilterCol.set(null);
                                              emitChange("filter", 1, pageSize(), nextF);
                                            },
                                            clearFilters: () => {
                                              draftFilterKeys.set([]);
                                              const nextF = { ...activeFilters(), [hc().colKey]: null };
                                              innerFilters.set(nextF);
                                              openFilterCol.set(null);
                                              emitChange("filter", 1, pageSize(), nextF);
                                            },
                                            close: () => openFilterCol.set(null),
                                          }),
                                        )}
                                      </If>
                                    </View>
                                  </PopupOverlay>
                              </View>
                            </If>
                          </If>
                        </View>
                      );
                    }}
                  </Each>
                </View>
              )}
            </Each>
          </View>
        </If>

        {/* Body */}
        <If when={props.scroll?.y !== undefined} else={renderBody()}>
          <Scroll style={{ maxHeight: parseColWidth(props.scroll?.y) }}>
            {renderBody()}
          </Scroll>
        </If>

        {/* Summary */}
        <If when={Boolean(props.summary)}>
          <SummaryContext.Provider value={{ leafWidths: leafWidthsList, bordered }}>
            {renderNode(props.summary!(processedData()))}
          </SummaryContext.Provider>
        </If>
      </View>
    );

    return props.scroll?.x !== undefined ? (
      <Scroll horizontal scrollbar={true}>
        {tableCore}
      </Scroll>
    ) : (
      tableCore
    );
  };

  const getPaginationPlacement = (side: "top" | "bottom"): string | undefined => {
    const pos = pagCfg()?.placement ?? pagCfg()?.position ?? ["bottomEnd"];
    if (pos.includes("none")) return undefined;
    return pos.find((p) => p.startsWith(side));
  };

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles({ position: "relative", width: "100%" }, semantic().styles.root, props.style)}
    >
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
              borderColor: token().colorBorderSecondary,
            },
            semantic().styles.title,
          )}
        >
          {renderNode(props.title!(processedData()), { fontSize: token().fontSize, color: token().colorTextHeading, fontWeight: "500" })}
        </View>
      </If>

      <View class={cx(semantic().classes.section, semantic().classes.content)} style={mergeStyles(semantic().styles.section, semantic().styles.content)}>
        {renderTableGrid()}
      </View>

      <If when={Boolean(props.footer)}>
        <View
          class={semantic().classes.footer}
          style={mergeStyles(
            {
              paddingHorizontal: 16,
              paddingVertical: 12,
              backgroundColor: token().colorFillAlter,
              borderBottomWidth: 1,
              borderLeftWidth: bordered() ? 1 : 0,
              borderRightWidth: bordered() ? 1 : 0,
              borderColor: token().colorBorderSecondary,
            },
            semantic().styles.footer,
          )}
        >
          {renderNode(props.footer!(processedData()), { fontSize: token().fontSize, color: token().colorText })}
        </View>
      </If>

      <If when={Boolean(getPaginationPlacement("bottom"))}>
        {() => renderPaginationBar(getPaginationPlacement("bottom"))}
      </If>

      {/* Loading overlay */}
      <If when={isLoading()}>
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
            gap: 8,
            zIndex: 10,
          }}
        >
          <Icon name="loading" size={26} color={token().colorPrimary} spin />
          <If when={typeof props.loading === "object" && props.loading.tip !== undefined}>
            {renderNode((props.loading as { tip?: JSX.Element }).tip, {
              fontSize: token().fontSize,
              color: token().colorPrimary,
            })}
          </If>
        </View>
      </If>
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
