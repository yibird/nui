import type { StyleProp, ViewStyle } from "nsh";
import type { GlobalToken, ThemeConfig } from "../../theme";
import type { Breakpoint } from "../_utils/responsive";
import { toNumber } from "../_utils/style";
import {
  EXPAND_COLUMN,
  SELECTION_COLUMN,
  type ColumnFilterItem,
  type ColumnGroupType,
  type ColumnsType,
  type ColumnType,
  type DataIndex,
  type FixedType,
  type Key,
  type ResolvedTableSemantic,
  type TableComponentToken,
  type TableProps,
  type TableSemanticClasses,
  type TableSemanticStyles,
} from "./types";

export type ColWidthValue = number | `${number}%`;

export function getByDataIndex(record: Record<string, unknown>, dataIndex: DataIndex | undefined): unknown {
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

export function getColKey<T>(col: ColumnType<T>, fallbackIdx: number): string {
  if (col.key !== undefined) return String(col.key);
  if (col.dataIndex !== undefined) {
    return Array.isArray(col.dataIndex) ? col.dataIndex.join(".") : String(col.dataIndex);
  }
  return `__col_${fallbackIdx}`;
}

export function isSpecialSelection(c: unknown): boolean {
  return c === SELECTION_COLUMN || (typeof c === "object" && c !== null && "__nui_selection_column" in c);
}

export function isSpecialExpand(c: unknown): boolean {
  return c === EXPAND_COLUMN || (typeof c === "object" && c !== null && "__nui_expand_column" in c);
}

export function isColumnGroup<T>(c: unknown): c is ColumnGroupType<T> {
  return typeof c === "object" && c !== null && "children" in c && Array.isArray((c as ColumnGroupType<T>).children);
}

export function parseColWidth(w: number | string | undefined): ColWidthValue | undefined {
  if (w === undefined) return undefined;
  if (typeof w === "number") return Number.isFinite(w) ? w : undefined;
  const trimmed = w.trim();
  if (trimmed.endsWith("%")) {
    const num = parseFloat(trimmed);
    return Number.isFinite(num) ? (trimmed as `${number}%`) : undefined;
  }
  const n = toNumber(trimmed, NaN);
  return Number.isNaN(n) ? undefined : n;
}

export function normalizeFixed(fixed: FixedType | undefined): "left" | "right" | undefined {
  if (!fixed) return undefined;
  if (fixed === true || fixed === "left" || fixed === "start") return "left";
  if (fixed === "right" || fixed === "end") return "right";
  return undefined;
}

export function getColClass(col?: { class?: string; className?: string }): string | undefined {
  if (!col) return undefined;
  if (col.class && col.className) return `${col.class} ${col.className}`;
  return col.class ?? col.className;
}

export function getRowKeyValue<T extends Record<string, unknown>>(
  record: T,
  index: number,
  rowKey?: string | ((record: T, index?: number) => Key),
): Key {
  if (typeof rowKey === "function") return rowKey(record, index);
  if (typeof rowKey === "string") {
    const val = record[rowKey];
    if (val !== undefined && val !== null) return val as Key;
  }
  if (record.key !== undefined && record.key !== null) return record.key as Key;
  return index;
}

export function collectAllRowKeys<T extends Record<string, unknown>>(
  rows: T[],
  childrenColName: string,
  rowKey?: string | ((record: T, index?: number) => Key),
  onlyExpandable?: (record: T) => boolean,
): Key[] {
  const keys: Key[] = [];
  const walk = (list: T[]) => {
    list.forEach((rec, i) => {
      const k = getRowKeyValue(rec, i, rowKey);
      if (!onlyExpandable || onlyExpandable(rec)) {
        keys.push(k);
      }
      const kids = rec[childrenColName];
      if (Array.isArray(kids) && kids.length > 0) {
        walk(kids as T[]);
      }
    });
  };
  walk(rows);
  return keys;
}

export function flattenAllRecords<T extends Record<string, unknown>>(
  rows: T[],
  childrenColName: string,
  rowKey?: string | ((record: T, index?: number) => Key),
): Array<{ record: T; key: Key; parentKey: Key | null; childKeys: Key[] }> {
  const out: Array<{ record: T; key: Key; parentKey: Key | null; childKeys: Key[] }> = [];
  const walk = (list: T[], parentKey: Key | null) => {
    list.forEach((rec, i) => {
      const key = getRowKeyValue(rec, i, rowKey);
      const kids = rec[childrenColName];
      const childArr = Array.isArray(kids) ? (kids as T[]) : [];
      const childKeys = childArr.map((c, ci) => getRowKeyValue(c, ci, rowKey));
      out.push({ record: rec, key, parentKey, childKeys });
      if (childArr.length > 0) walk(childArr, key);
    });
  };
  walk(rows, null);
  return out;
}

export function collectDescendantKeys<T extends Record<string, unknown>>(
  record: T,
  childrenColName: string,
  rowKey?: string | ((record: T, index?: number) => Key),
): Key[] {
  const out: Key[] = [];
  const kids = record[childrenColName];
  if (!Array.isArray(kids)) return out;
  (kids as T[]).forEach((child, i) => {
    out.push(getRowKeyValue(child, i, rowKey));
    out.push(...collectDescendantKeys(child, childrenColName, rowKey));
  });
  return out;
}

export function resolveVisibleColumns<T>(
  cols: ColumnsType<T>,
  screens: Record<Breakpoint, boolean>,
): ColumnsType<T> {
  const out: ColumnsType<T> = [];
  for (const c of cols) {
    if (isSpecialSelection(c) || isSpecialExpand(c)) {
      out.push(c);
      continue;
    }
    if (isColumnGroup<T>(c)) {
      if (c.hidden) continue;
      if (c.responsive && c.responsive.length > 0 && !c.responsive.some((bp) => screens[bp])) {
        continue;
      }
      const nextKids = resolveVisibleColumns(c.children, screens);
      if (nextKids.length > 0) {
        out.push({ ...c, children: nextKids });
      }
      continue;
    }
    const col = c as ColumnType<T>;
    if (col.hidden) continue;
    if (col.responsive && col.responsive.length > 0 && !col.responsive.some((bp) => screens[bp])) {
      continue;
    }
    out.push(col);
  }
  return out;
}

export interface InternalLeaf<T> {
  kind: "selection" | "expand" | "data";
  colKey: string;
  col?: ColumnType<T>;
  width?: ColWidthValue;
  fixed?: "left" | "right";
  fixedLeftOffset?: number;
  fixedRightOffset?: number;
  isLastFixedLeft?: boolean;
  isFirstFixedRight?: boolean;
  isGappedFixedLeft?: boolean;
  isGappedFixedRight?: boolean;
}

export interface HeaderCell<T> {
  kind: "selection" | "expand" | "data";
  colKey: string;
  col?: ColumnType<T>;
  title?: ColumnType<T>["title"];
  leafStart: number;
  leafCount: number;
  rowSpan: number;
  colSpan: number;
  fixed?: "left" | "right";
  fixedLeftOffset?: number;
  fixedRightOffset?: number;
  isLastFixedLeft?: boolean;
  isFirstFixedRight?: boolean;
}

export interface ResolvedHeaderCell<T> extends HeaderCell<T> {
  effectiveSpan: number;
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

export function buildColumnsLayout<T>(
  rawCols: ColumnsType<T>,
  options: {
    hasSelection: boolean;
    hasExpandCol: boolean;
    selWidth: ColWidthValue;
    expWidth: ColWidthValue;
    selFixed?: FixedType;
    expFixed?: FixedType;
    defaultLeafWidth?: number;
  },
): { headerRows: HeaderCell<T>[][]; leaves: InternalLeaf<T>[]; hasFixedLeft: boolean; hasFixedRight: boolean } {
  const cols = [...rawCols];
  const selNormFixed = normalizeFixed(options.selFixed);
  const expNormFixed = normalizeFixed(options.expFixed);

  if (options.hasSelection && !cols.some(isSpecialSelection)) {
    cols.unshift(SELECTION_COLUMN);
  }
  if (options.hasExpandCol && !cols.some(isSpecialExpand)) {
    const insertAt = cols.some(isSpecialSelection) ? 1 : 0;
    cols.splice(insertAt, 0, EXPAND_COLUMN);
  }

  const maxDepth = getMaxDepth(cols);
  const headerRows: HeaderCell<T>[][] = Array.from({ length: maxDepth }, () => []);
  const leaves: InternalLeaf<T>[] = [];
  let leafIdx = 0;

  const visit = (list: ColumnsType<T>, depth: number, inheritedFixed?: "left" | "right") => {
    for (const c of list) {
      if (isSpecialSelection(c)) {
        const idx = leafIdx++;
        const fixed = selNormFixed ?? inheritedFixed;
        leaves.push({ kind: "selection", colKey: "__selection__", width: options.selWidth, fixed });
        headerRows[depth].push({
          kind: "selection",
          colKey: "__selection__",
          leafStart: idx,
          leafCount: 1,
          rowSpan: maxDepth - depth,
          colSpan: 1,
          fixed,
        });
      } else if (isSpecialExpand(c)) {
        const idx = leafIdx++;
        const fixed = expNormFixed ?? inheritedFixed;
        leaves.push({ kind: "expand", colKey: "__expand__", width: options.expWidth, fixed });
        headerRows[depth].push({
          kind: "expand",
          colKey: "__expand__",
          leafStart: idx,
          leafCount: 1,
          rowSpan: maxDepth - depth,
          colSpan: 1,
          fixed,
        });
      } else if (isColumnGroup<T>(c)) {
        const start = leafIdx;
        const grpFixed = normalizeFixed(c.fixed) ?? inheritedFixed;
        visit(c.children, depth + 1, grpFixed);
        const count = leafIdx - start;
        headerRows[depth].push({
          kind: "data",
          colKey: getColKey(c, start),
          col: c,
          title: c.title,
          leafStart: start,
          leafCount: Math.max(1, count),
          rowSpan: 1,
          colSpan: c.colSpan ?? Math.max(1, count),
          fixed: grpFixed,
        });
      } else {
        const col = c as ColumnType<T>;
        const idx = leafIdx++;
        const ck = getColKey(col, idx);
        const fixed = normalizeFixed(col.fixed) ?? inheritedFixed;
        leaves.push({
          kind: "data",
          colKey: ck,
          col,
          width: parseColWidth(col.width),
          fixed,
        });
        headerRows[depth].push({
          kind: "data",
          colKey: ck,
          col,
          title: col.title,
          leafStart: idx,
          leafCount: 1,
          rowSpan: maxDepth - depth,
          colSpan: col.colSpan ?? 1,
          fixed,
        });
      }
    }
  };

  visit(cols, 0);

  // Compute sticky offsets for fixed left / right leaves (supports gapped fixed columns)
  let accLeft = 0;
  let lastLeftIdx = -1;
  let seenNonFixedSinceLeft = false;
  for (let i = 0; i < leaves.length; i += 1) {
    const leaf = leaves[i];
    if (leaf.fixed === "left") {
      leaf.fixedLeftOffset = accLeft;
      if (seenNonFixedSinceLeft) leaf.isGappedFixedLeft = true;
      accLeft += typeof leaf.width === "number" ? leaf.width : (options.defaultLeafWidth ?? 120);
      lastLeftIdx = i;
    } else if (lastLeftIdx >= 0) {
      seenNonFixedSinceLeft = true;
    }
  }
  if (lastLeftIdx >= 0) {
    leaves[lastLeftIdx].isLastFixedLeft = true;
  }

  let accRight = 0;
  let firstRightIdx = -1;
  let seenNonFixedSinceRight = false;
  for (let i = leaves.length - 1; i >= 0; i -= 1) {
    const leaf = leaves[i];
    if (leaf.fixed === "right") {
      leaf.fixedRightOffset = accRight;
      if (seenNonFixedSinceRight) leaf.isGappedFixedRight = true;
      accRight += typeof leaf.width === "number" ? leaf.width : (options.defaultLeafWidth ?? 120);
      firstRightIdx = i;
    } else if (firstRightIdx >= 0) {
      seenNonFixedSinceRight = true;
    }
  }
  if (firstRightIdx >= 0) {
    leaves[firstRightIdx].isFirstFixedRight = true;
  }

  // Propagate offsets to header cells
  for (const row of headerRows) {
    for (const hc of row) {
      const firstLeaf = leaves[hc.leafStart];
      const lastLeaf = leaves[hc.leafStart + hc.leafCount - 1];
      if (firstLeaf?.fixed === "left") {
        hc.fixed = "left";
        hc.fixedLeftOffset = firstLeaf.fixedLeftOffset;
        hc.isLastFixedLeft = Boolean(lastLeaf?.isLastFixedLeft);
      } else if (lastLeaf?.fixed === "right") {
        hc.fixed = "right";
        hc.fixedRightOffset = lastLeaf.fixedRightOffset;
        hc.isFirstFixedRight = Boolean(firstLeaf?.isFirstFixedRight);
      }
    }
  }

  return {
    headerRows,
    leaves,
    hasFixedLeft: lastLeftIdx >= 0,
    hasFixedRight: firstRightIdx >= 0,
  };
}

export function resolveHeaderRowSpans<T>(headerRows: HeaderCell<T>[][]): ResolvedHeaderCell<T>[][] {
  return headerRows.map((row) => {
    const out: ResolvedHeaderCell<T>[] = [];
    let skipRemaining = 0;
    for (const cell of row) {
      if (skipRemaining > 0) {
        skipRemaining -= cell.leafCount;
        continue;
      }
      const explicit = cell.col?.colSpan;
      if (explicit === 0) {
        continue;
      }
      if (explicit !== undefined && explicit > cell.leafCount) {
        out.push({ ...cell, effectiveSpan: explicit });
        skipRemaining = explicit - cell.leafCount;
      } else {
        out.push({ ...cell, effectiveSpan: cell.leafCount });
      }
    }
    return out;
  });
}

export function filterTreeItems(
  items: ColumnFilterItem[],
  query: string,
  matcher?: boolean | ((input: string, item: ColumnFilterItem) => boolean),
): ColumnFilterItem[] {
  const trimmed = query.trim();
  if (!trimmed) return items;
  const qLower = trimmed.toLowerCase();
  const matchItem = (it: ColumnFilterItem) => {
    if (typeof matcher === "function") return matcher(trimmed, it);
    const textStr = typeof it.text === "string" || typeof it.text === "number" ? String(it.text) : "";
    return textStr.toLowerCase().includes(qLower) || String(it.value).toLowerCase().includes(qLower);
  };
  const walk = (list: ColumnFilterItem[]): ColumnFilterItem[] => {
    const out: ColumnFilterItem[] = [];
    for (const it of list) {
      const childMatches = it.children ? walk(it.children) : [];
      if (matchItem(it) || childMatches.length > 0) {
        out.push(childMatches.length > 0 ? { ...it, children: childMatches } : { ...it });
      }
    }
    return out;
  };
  return walk(items);
}

export function collectFilterKeys(items: ColumnFilterItem[]): Key[] {
  const out: Key[] = [];
  const walk = (list: ColumnFilterItem[]) => {
    for (const it of list) {
      out.push(it.value as Key);
      if (it.children && it.children.length > 0) walk(it.children);
    }
  };
  walk(items);
  return out;
}

export function collectFilterNodeLeafKeys(item: ColumnFilterItem): Key[] {
  if (!item.children || item.children.length === 0) return [item.value as Key];
  const out: Key[] = [];
  for (const ch of item.children) {
    out.push(...collectFilterNodeLeafKeys(ch));
  }
  return out;
}

export function resolveTableTokens(token: GlobalToken, themeConfig: ThemeConfig): TableComponentToken {
  const overrides = (themeConfig.components?.Table ?? {}) as Partial<TableComponentToken>;
  const isDark = Boolean(token.isDark);
  return {
    headerBg: overrides.headerBg ?? token.colorFillAlter,
    headerColor: overrides.headerColor ?? token.colorTextHeading,
    headerSortActiveBg: overrides.headerSortActiveBg ?? (isDark ? "#303030" : "#f0f0f0"),
    headerSortHoverBg: overrides.headerSortHoverBg ?? (isDark ? "#303030" : "#f0f0f0"),
    bodySortBg: overrides.bodySortBg ?? (isDark ? "#1d1d1d" : "#fafafa"),
    rowHoverBg: overrides.rowHoverBg ?? token.colorFillAlter,
    rowSelectedBg: overrides.rowSelectedBg ?? token.controlItemBgActive,
    rowSelectedHoverBg: overrides.rowSelectedHoverBg ?? token.controlItemBgActiveHover,
    rowExpandedBg: overrides.rowExpandedBg ?? token.colorFillAlter,
    cellPaddingBlock: overrides.cellPaddingBlock ?? (token.isCompact ? 8 : 16),
    cellPaddingInline: overrides.cellPaddingInline ?? (token.isCompact ? 8 : 16),
    cellPaddingBlockMD: overrides.cellPaddingBlockMD ?? (token.isCompact ? 8 : 12),
    cellPaddingInlineMD: overrides.cellPaddingInlineMD ?? (token.isCompact ? 4 : 8),
    cellPaddingBlockSM: overrides.cellPaddingBlockSM ?? (token.isCompact ? 4 : 8),
    cellPaddingInlineSM: overrides.cellPaddingInlineSM ?? (token.isCompact ? 4 : 8),
    cellFontSize: overrides.cellFontSize ?? token.fontSize,
    cellFontSizeMD: overrides.cellFontSizeMD ?? token.fontSize,
    cellFontSizeSM: overrides.cellFontSizeSM ?? token.fontSize,
    borderColor: overrides.borderColor ?? token.colorBorderSecondary,
    headerBorderRadius: overrides.headerBorderRadius ?? token.borderRadiusLG,
    footerBg: overrides.footerBg ?? token.colorFillAlter,
    footerColor: overrides.footerColor ?? token.colorText,
    fixedHeaderSortActiveBg: overrides.fixedHeaderSortActiveBg ?? (isDark ? "#303030" : "#f0f0f0"),
    headerSplitColor: overrides.headerSplitColor ?? token.colorBorderSecondary,
    headerFilterHoverBg: overrides.headerFilterHoverBg ?? token.colorFillTertiary,
    headerIconColor: overrides.headerIconColor ?? (isDark ? token.colorTextQuaternary : "rgba(0,0,0,0.2925)"),
    headerIconHoverColor: overrides.headerIconHoverColor ?? (isDark ? token.colorTextSecondary : "rgba(0,0,0,0.572)"),
    filterDropdownBg: overrides.filterDropdownBg ?? token.colorBgElevated,
    filterDropdownMenuBg: overrides.filterDropdownMenuBg ?? token.colorBgElevated,
    expandIconBg: overrides.expandIconBg ?? token.colorBgContainer,
    expandIconSize: overrides.expandIconSize ?? 17,
    selectionColumnWidth: overrides.selectionColumnWidth ?? 32,
    stickyScrollBarBg: overrides.stickyScrollBarBg ?? (isDark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.25)"),
    stickyScrollBarBorderRadius: overrides.stickyScrollBarBorderRadius ?? 100,
  };
}

export function resolveTableSemantic<T extends Record<string, unknown>>(
  props: TableProps<T>,
): ResolvedTableSemantic {
  const c: TableSemanticClasses = typeof props.classes === "function" ? props.classes({ props }) : (props.classes ?? {});
  const s: TableSemanticStyles = typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {});

  const headerC = typeof c.header === "string" ? { wrapper: c.header } : (c.header ?? {});
  const bodyC = typeof c.body === "string" ? { wrapper: c.body } : (c.body ?? {});

  const headerS =
    s.header && typeof s.header === "object" && ("wrapper" in s.header || "row" in s.header || "cell" in s.header)
      ? (s.header as { wrapper?: StyleProp<ViewStyle>; row?: StyleProp<ViewStyle>; cell?: StyleProp<ViewStyle> })
      : { wrapper: s.header as StyleProp<ViewStyle> | undefined };

  const bodyS =
    s.body && typeof s.body === "object" && ("wrapper" in s.body || "row" in s.body || "cell" in s.body)
      ? (s.body as { wrapper?: StyleProp<ViewStyle>; row?: StyleProp<ViewStyle>; cell?: StyleProp<ViewStyle> })
      : { wrapper: s.body as StyleProp<ViewStyle> | undefined };

  return {
    classes: {
      root: c.root,
      section: c.section,
      title: c.title,
      footer: c.footer,
      content: c.content,
      headerWrapper: headerC.wrapper,
      headerRow: headerC.row,
      headerCell: headerC.cell,
      bodyWrapper: bodyC.wrapper,
      bodyRow: bodyC.row,
      bodyCell: bodyC.cell,
      paginationRoot: c.pagination?.root,
      paginationItem: c.pagination?.item,
    },
    styles: {
      root: s.root,
      section: s.section,
      title: s.title,
      footer: s.footer,
      content: s.content,
      headerWrapper: headerS.wrapper,
      headerRow: headerS.row,
      headerCell: headerS.cell,
      bodyWrapper: bodyS.wrapper,
      bodyRow: bodyS.row,
      bodyCell: bodyS.cell,
      paginationRoot: s.pagination?.root,
      paginationItem: s.pagination?.item,
    },
  };
}

export function getEstimatedTotalWidth<T>(leaves: InternalLeaf<T>[], defaultWidth = 120): number {
  return leaves.reduce((sum, l) => sum + (typeof l.width === "number" ? l.width : (l.col?.minWidth ?? defaultWidth)), 0);
}
