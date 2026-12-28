import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { Locale } from "../../locale";
import type { Breakpoint } from "../_utils/responsive";
import type { SizeType } from "../config-provider";
import type { PaginationProps } from "../pagination";
import type { SpinProps } from "../spin";
import type { TooltipProps } from "../tooltip";

export type Key = string | number;
export type SortOrder = "descend" | "ascend" | null;
export type FilterValue = Array<Key | boolean>;
export type DataIndex = string | number | readonly (string | number)[];
export type RowSelectionType = "checkbox" | "radio";
export type FixedType = boolean | "left" | "right" | "start" | "end";

export const SELECTION_ALL = "SELECT_ALL" as const;
export const SELECTION_INVERT = "SELECT_INVERT" as const;
export const SELECTION_NONE = "SELECT_NONE" as const;
export const EXPAND_COLUMN = { __nui_expand_column: true } as const;
export const SELECTION_COLUMN = { __nui_selection_column: true } as const;

export type TableLocale = Partial<Locale["Table"]>;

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

export interface FilterConfirmProps {
  closeDropdown?: boolean;
}

export interface FilterClearProps {
  confirm?: boolean;
  closeDropdown?: boolean;
}

export interface FilterDropdownProps {
  prefixCls?: string;
  selectedKeys: Key[];
  setSelectedKeys: (keys: Key[]) => void;
  confirm: (param?: FilterConfirmProps) => void;
  clearFilters?: (param?: FilterClearProps) => void;
  close: () => void;
  filters?: ColumnFilterItem[];
  visible?: boolean;
}

export interface CellAttributes {
  colSpan?: number;
  rowSpan?: number;
  class?: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  onClick?: () => void;
  onDoubleClick?: () => void;
  onDblclick?: () => void;
  onContextMenu?: (e: unknown) => void;
  onMouseEnter?: (e: unknown) => void;
  onMouseLeave?: (e: unknown) => void;
}

export interface ColumnType<RecordType = Record<string, unknown>> {
  key?: Key;
  title?: JSX.Element | ((props: { sortOrder?: SortOrder; sortColumn?: ColumnType<RecordType>; filters?: Record<string, FilterValue | null> }) => JSX.Element);
  dataIndex?: DataIndex;
  width?: number | string;
  minWidth?: number;
  align?: "left" | "center" | "right";
  fixed?: FixedType;
  hidden?: boolean;
  responsive?: Breakpoint[];
  ellipsis?: boolean | { showTitle?: boolean };
  colSpan?: number;
  rowScope?: "row" | "rowgroup";
  resizable?: boolean;
  shouldCellUpdate?: (record: RecordType, prevRecord: RecordType) => boolean;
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
  sortIcon?: (props: { sortOrder: SortOrder }) => JSX.Element;
  showSorterTooltip?: boolean | TooltipProps;
  filters?: ColumnFilterItem[];
  onFilter?: (value: Key | boolean, record: RecordType) => boolean;
  filterSearch?: boolean | ((input: string, item: ColumnFilterItem) => boolean);
  filterMultiple?: boolean;
  filterMode?: "menu" | "tree";
  filterOnClose?: boolean;
  filterResetToDefaultFilteredValue?: boolean;
  filtered?: boolean;
  filteredValue?: FilterValue | null;
  defaultFilteredValue?: FilterValue | null;
  filterIcon?: JSX.Element | ((filtered: boolean) => JSX.Element);
  filterDropdown?: JSX.Element | ((props: FilterDropdownProps) => JSX.Element);
  filterDropdownProps?: {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    placement?: "bottomLeft" | "bottomRight" | "topLeft" | "topRight" | "bottom" | "top";
  };
  render?: (value: unknown, record: RecordType, index: number) => JSX.Element;
  customRender?: (ctx: {
    text: unknown;
    value: unknown;
    record: RecordType;
    index: number;
    column: ColumnType<RecordType>;
  }) => JSX.Element;
  onCell?: (record: RecordType, rowIndex: number) => CellAttributes;
  onHeaderCell?: (column: ColumnType<RecordType>, index: number) => CellAttributes;
  class?: string;
  className?: string;
  headerStyle?: StyleProp<ViewStyle>;
  cellStyle?: StyleProp<ViewStyle>;
}

export interface ColumnGroupType<RecordType = Record<string, unknown>>
  extends Omit<ColumnType<RecordType>, "dataIndex"> {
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
  checkStrictly?: boolean;
  preserveSelectedRowKeys?: boolean;
  align?: "left" | "center" | "right";
  onChange?: (
    selectedRowKeys: Key[],
    selectedRows: T[],
    info: { type: "all" | "none" | "invert" | "single" | "multiple" },
  ) => void;
  onSelect?: (record: T, selected: boolean, selectedRows: T[], nativeEvent?: unknown) => void;
  onSelectAll?: (selected: boolean, selectedRows: T[], changeRows: T[]) => void;
  onSelectInvert?: (selectedRowKeys: Key[]) => void;
  onSelectNone?: () => void;
  getCheckboxProps?: (record: T) => { disabled?: boolean; name?: string };
  getTitleCheckboxProps?: () => { disabled?: boolean; name?: string };
  hideSelectAll?: boolean;
  fixed?: FixedType;
  columnWidth?: number | string;
  columnTitle?: JSX.Element;
  selections?: boolean | SelectionItemEntry[];
  renderCell?: (checked: boolean, record: T, index: number, originNode: JSX.Element) => JSX.Element;
  onCell?: (record: T, rowIndex: number) => CellAttributes;
}

export interface ExpandIconProps<T = Record<string, unknown>> {
  expanded: boolean;
  record: T;
  expandable: boolean;
  onExpand: (record?: T, e?: unknown) => void;
}

export interface ExpandableConfig<T = Record<string, unknown>> {
  expandedRowKeys?: Key[];
  defaultExpandedRowKeys?: Key[];
  defaultExpandAllRows?: boolean;
  expandedRowRender?: (record: T, index: number, indent: number, expanded: boolean) => JSX.Element;
  expandedRowClassName?: string | ((record: T, index: number, indent: number) => string);
  expandedRowOffset?: number;
  rowExpandable?: (record: T) => boolean;
  onExpand?: (expanded: boolean, record: T) => void;
  onExpandAll?: (expanded: boolean, expandedRows: T[]) => void;
  onExpandedRowsChange?: (expandedKeys: Key[]) => void;
  expandRowByClick?: boolean;
  showExpandAll?: boolean;
  showExpandColumn?: boolean;
  fixed?: FixedType;
  forceRender?: boolean;
  indentSize?: number;
  columnTitle?: JSX.Element;
  columnWidth?: number | string;
  expandIcon?: (props: ExpandIconProps<T>) => JSX.Element;
  childrenColumnName?: string;
}

export type TablePaginationPlacement =
  | "topStart"
  | "topCenter"
  | "topEnd"
  | "bottomStart"
  | "bottomCenter"
  | "bottomEnd"
  | "none";

export type TablePaginationLegacyPosition =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight"
  | "none";

export interface TablePaginationConfig extends Omit<PaginationProps, "classes" | "styles"> {
  placement?: TablePaginationPlacement[];
  position?: TablePaginationLegacyPosition[];
  classes?: PaginationProps["classes"];
  styles?: PaginationProps["styles"];
}

export interface SorterResult<RecordType = Record<string, unknown>> {
  column?: ColumnType<RecordType>;
  order?: SortOrder;
  field?: DataIndex;
  columnKey?: Key;
}

export interface TableStickyConfig {
  offsetHeader?: number;
  offsetSummary?: number;
  offsetScroll?: number;
  getContainer?: () => unknown;
}

export interface TableScrollConfig {
  x?: number | string | true;
  y?: number | string;
  scrollToFirstRowOnChange?: boolean;
}

export type TableCustomComponent<P = Record<string, unknown>> = (props: P) => JSX.Element;

export interface TableComponents<RecordType = Record<string, unknown>> {
  table?: TableCustomComponent<{ children?: JSX.Element; style?: StyleProp<ViewStyle>; class?: string }>;
  header?: {
    wrapper?: TableCustomComponent<{ children?: JSX.Element; style?: StyleProp<ViewStyle>; class?: string }>;
    row?: TableCustomComponent<{ children?: JSX.Element; style?: StyleProp<ViewStyle>; class?: string; index?: number }>;
    cell?: TableCustomComponent<{ children?: JSX.Element; style?: StyleProp<ViewStyle>; class?: string; column?: ColumnType<RecordType> }>;
  };
  body?: {
    wrapper?: TableCustomComponent<{ children?: JSX.Element; style?: StyleProp<ViewStyle>; class?: string }>;
    row?: TableCustomComponent<CellAttributes & { children?: JSX.Element; record?: RecordType; index?: number; "data-row-key"?: Key }>;
    cell?: TableCustomComponent<CellAttributes & { children?: JSX.Element; record?: RecordType; index?: number; column?: ColumnType<RecordType> }>;
  };
  ExpandIcon?: TableCustomComponent<ExpandIconProps<RecordType>>;
}

export interface TableSemanticClasses {
  root?: string;
  section?: string;
  title?: string;
  footer?: string;
  content?: string;
  header?: string | { wrapper?: string; row?: string; cell?: string };
  body?: string | { wrapper?: string; row?: string; cell?: string };
  pagination?: { root?: string; item?: string };
}

export interface TableSemanticStyles {
  root?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  title?: StyleProp<ViewStyle>;
  footer?: StyleProp<ViewStyle>;
  content?: StyleProp<ViewStyle>;
  header?: StyleProp<ViewStyle> | { wrapper?: StyleProp<ViewStyle>; row?: StyleProp<ViewStyle>; cell?: StyleProp<ViewStyle> };
  body?: StyleProp<ViewStyle> | { wrapper?: StyleProp<ViewStyle>; row?: StyleProp<ViewStyle>; cell?: StyleProp<ViewStyle> };
  pagination?: { root?: StyleProp<ViewStyle>; item?: StyleProp<ViewStyle> };
}

export type TableSemanticName = "root" | "section" | "title" | "footer" | "content" | "header" | "body";

export interface TableHeaderCellSlotProps<RecordType = Record<string, unknown>> {
  title: JSX.Element;
  column: ColumnType<RecordType>;
  index: number;
}

export interface TableBodyCellSlotProps<RecordType = Record<string, unknown>> {
  text: unknown;
  value: unknown;
  record: RecordType;
  index: number;
  column: ColumnType<RecordType>;
}

export interface TableComponentToken {
  headerBg: string;
  headerColor: string;
  headerSortActiveBg: string;
  headerSortHoverBg: string;
  bodySortBg: string;
  rowHoverBg: string;
  rowSelectedBg: string;
  rowSelectedHoverBg: string;
  rowExpandedBg: string;
  cellPaddingBlock: number;
  cellPaddingInline: number;
  cellPaddingBlockMD: number;
  cellPaddingInlineMD: number;
  cellPaddingBlockSM: number;
  cellPaddingInlineSM: number;
  cellFontSize: number;
  cellFontSizeMD: number;
  cellFontSizeSM: number;
  borderColor: string;
  headerBorderRadius: number;
  footerBg: string;
  footerColor: string;
  fixedHeaderSortActiveBg: string;
  headerSplitColor: string;
  headerFilterHoverBg: string;
  headerIconColor: string;
  headerIconHoverColor: string;
  filterDropdownBg: string;
  filterDropdownMenuBg: string;
  expandIconBg: string;
  expandIconSize: number;
  selectionColumnWidth: number;
  stickyScrollBarBg: string;
  stickyScrollBarBorderRadius: number;
}

export interface TableProps<RecordType extends Record<string, unknown> = Record<string, unknown>> {
  columns?: ColumnsType<RecordType>;
  dataSource?: RecordType[];
  rowKey?: string | ((record: RecordType, index?: number) => Key);
  rowSelection?: TableRowSelection<RecordType>;
  expandable?: ExpandableConfig<RecordType>;
  pagination?: false | TablePaginationConfig;
  bordered?: boolean;
  size?: SizeType;
  loading?: boolean | SpinProps;
  showHeader?: boolean;
  rowHoverable?: boolean;
  tableLayout?: "auto" | "fixed";
  sticky?: boolean | TableStickyConfig;
  virtual?: boolean;
  scroll?: TableScrollConfig;
  locale?: TableLocale;
  components?: TableComponents<RecordType>;
  title?: (data: RecordType[]) => JSX.Element;
  footer?: (data: RecordType[]) => JSX.Element;
  summary?: (data: RecordType[]) => JSX.Element;
  headerCell?: (props: TableHeaderCellSlotProps<RecordType>) => JSX.Element;
  bodyCell?: (props: TableBodyCellSlotProps<RecordType>) => JSX.Element;
  rowClassName?: string | ((record: RecordType, index: number) => string);
  onRow?: (record: RecordType, index: number) => CellAttributes;
  onHeaderRow?: (columns: ColumnType<RecordType>[], index: number) => CellAttributes;
  onChange?: (
    pagination: TablePaginationConfig,
    filters: Record<string, FilterValue | null>,
    sorter: SorterResult<RecordType> | SorterResult<RecordType>[],
    extra: { currentDataSource: RecordType[]; action: "paginate" | "sort" | "filter" },
  ) => void;
  onResizeColumn?: (width: number, column: ColumnType<RecordType>, columnKey: Key) => void;
  onScroll?: (event: { offset: { x: number; y: number } }) => void;
  onUpdateExpandedRowKeys?: (keys: Key[]) => void;
  emptyText?: JSX.Element;
  sortDirections?: SortOrder[];
  showSorterTooltip?: boolean | TooltipProps;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: TableSemanticClasses | ((info: { props: TableProps<RecordType> }) => TableSemanticClasses);
  styles?: TableSemanticStyles | ((info: { props: TableProps<RecordType> }) => TableSemanticStyles);
  children?: JSX.Element;
}

export type ResolvedTableSemantic = {
  classes: {
    root?: string;
    section?: string;
    title?: string;
    footer?: string;
    content?: string;
    headerWrapper?: string;
    headerRow?: string;
    headerCell?: string;
    bodyWrapper?: string;
    bodyRow?: string;
    bodyCell?: string;
    paginationRoot?: string;
    paginationItem?: string;
  };
  styles: {
    root?: StyleProp<ViewStyle>;
    section?: StyleProp<ViewStyle>;
    title?: StyleProp<ViewStyle>;
    footer?: StyleProp<ViewStyle>;
    content?: StyleProp<ViewStyle>;
    headerWrapper?: StyleProp<ViewStyle>;
    headerRow?: StyleProp<ViewStyle>;
    headerCell?: StyleProp<ViewStyle>;
    bodyWrapper?: StyleProp<ViewStyle>;
    bodyRow?: StyleProp<ViewStyle>;
    bodyCell?: StyleProp<ViewStyle>;
    paginationRoot?: StyleProp<ViewStyle>;
    paginationItem?: StyleProp<ViewStyle>;
  };
};

export type TextStyleLike = StyleProp<TextStyle>;
