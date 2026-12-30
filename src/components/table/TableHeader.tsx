import { View } from "nsh";
import type { JSX, TextStyle, ViewRef, ViewStyle } from "nsh";
import { PopupOverlay } from "../_internal";
import { renderNode } from "../_utils/render";
import { cx, mergeStyles } from "../_utils/style";
import { CaretDown, CaretUp, Down, Minus, Plus } from "../_icons";
import { Tooltip, type TooltipProps } from "../tooltip";
import { useToken } from "../../theme";
import type { Locale } from "../../locale";
import { TableCheckbox } from "./controls";
import { TableFilterTrigger } from "./FilterDropdown";
import { ResizableHandle } from "./ResizableHandle";
import {
  SELECTION_ALL,
  SELECTION_INVERT,
  SELECTION_NONE,
  type ColumnType,
  type FilterValue,
  type Key,
  type SelectionItem,
  type SelectionItemEntry,
  type SortOrder,
  type TableProps,
} from "./types";
import {
  getColClass,
  type HeaderCell,
  type ResolvedHeaderCell,
  type resolveTableSemantic,
  type resolveTableTokens,
} from "./utils";

type TableSemantic = ReturnType<typeof resolveTableSemantic>;
type TableTokens = ReturnType<typeof resolveTableTokens>;

const justifyFor = (
  align?: "left" | "center" | "right",
  fallback: ViewStyle["justifyContent"] = "space-between",
): ViewStyle["justifyContent"] =>
  align === "center" ? "center" : align === "right" ? "flex-end" : fallback;

export interface TableHeaderProps<RecordType extends Record<string, unknown>> {
  tableProps: TableProps<RecordType>;
  prefixCls: () => string;
  tableTokens: () => TableTokens;
  tableLocale: () => Locale["Table"];
  semantic: () => TableSemantic;
  bordered: () => boolean;
  cellFontSize: () => number;
  cellPad: () => ViewStyle;
  headerTextStyle: () => TextStyle;
  resolvedHeaderRows: () => ResolvedHeaderCell<RecordType>[][];
  spanWidthStyle: (startIdx: number, spanCount: number) => ViewStyle;
  headerFixedStyle: (hc: HeaderCell<RecordType>, bgColor: string) => ViewStyle;
  stickyCfg: () => { offsetHeader?: number; offsetSummary?: number } | null;
  activeFilters: () => Record<string, FilterValue | null>;
  getSorterOrderFor: (colKey: string) => SortOrder;
  selectedRowKeys: () => Key[];
  selectedKeySet?: () => Set<Key>;
  expandedRowKeys: () => Key[];
  expandedKeySet?: () => Set<Key>;
  selectableCurrentKeys: () => Key[];
  selectableAllKeys: () => Key[];
  allExpandableKeys: () => Key[];
  openFilterCol: () => string | null;
  setOpenFilterCol: (colKey: string | null) => void;
  selectionMenuOpen: () => boolean;
  setSelectionMenuOpen: (open: boolean) => void;
  selectionAnchorRef: () => ViewRef | null;
  setSelectionAnchorRef: (el: ViewRef | null) => void;
  colWidthOverrides: () => Record<string, number>;
  measuredColWidths: Map<string, number>;
  onResizeColumn: (col: ColumnType<RecordType>, colKey: string, width: number) => void;
  onToggleSort: (col: ColumnType<RecordType>, colKey: string) => void;
  onFilterCommit: (colKey: string, nextVals: FilterValue | null, shouldClose: boolean) => void;
  onUpdateSelection: (nextKeys: Key[], infoType: "all" | "none" | "invert" | "single" | "multiple") => void;
  onToggleExpandAll: () => void;
}

export function TableHeader<RecordType extends Record<string, unknown>>(
  props: TableHeaderProps<RecordType>,
): JSX.Element {
  const { token } = useToken();
  const tt = props.tableTokens;
  const tProps = props.tableProps;

  const renderHeaderCell = (
    hc: () => ResolvedHeaderCell<RecordType>,
    rIdx: () => number,
    cIdx: () => number,
    rowLen: () => number,
    opts?: {
      widthStyle?: ViewStyle;
      isFirstCol?: boolean;
      isLastCol?: boolean;
      borderBottom?: boolean;
    },
  ): JSX.Element => {
                const isSelCol = () => hc().kind === "selection";
                const isExpCol = () => hc().kind === "expand";
                const col = () => hc().col;
                const curOrder = () => props.getSorterOrderFor(hc().colKey);
                const isSorted = () => curOrder() !== null;
                const hasFilters = () => Boolean(col()?.filters?.length || col()?.filterDropdown !== undefined);

                const hCellAttrs = () =>
                  col()?.onHeaderCell ? col()!.onHeaderCell!(col()!, hc().leafStart) : {};

                const allPageKeys = () => props.selectableCurrentKeys();
                const allChecked = () => {
                  const ks = allPageKeys();
                  if (ks.length === 0) return false;
                  const selSet = props.selectedKeySet?.();
                  return selSet
                    ? ks.every((k) => selSet.has(k))
                    : ks.every((k) => props.selectedRowKeys().includes(k));
                };
                const someChecked = () => {
                  const ks = allPageKeys();
                  const selSet = props.selectedKeySet?.();
                  const anyHit = selSet
                    ? ks.some((k) => selSet.has(k))
                    : ks.some((k) => props.selectedRowKeys().includes(k));
                  return anyHit && !allChecked();
                };
                const titleCbDisabled = () => Boolean(tProps.rowSelection?.getTitleCheckboxProps?.()?.disabled);

                const expKeys = () => props.allExpandableKeys();
                const allExpanded = () => {
                  const ks = expKeys();
                  if (ks.length === 0) return false;
                  const expSet = props.expandedKeySet?.();
                  return expSet
                    ? ks.every((k) => expSet.has(k))
                    : ks.every((k) => props.expandedRowKeys().includes(k));
                };

                const selectionDropdownItems = (): SelectionItem[] => {
                  const raw = tProps.rowSelection?.selections;
                  if (!raw) return [];
                  const list: SelectionItemEntry[] =
                    raw === true ? [SELECTION_ALL, SELECTION_INVERT, SELECTION_NONE] : raw;
                  return list.map((item) => {
                    if (item === SELECTION_ALL) {
                      return {
                        key: "all",
                        text: props.tableLocale().selectionAll,
                        onSelect: () => props.onUpdateSelection(props.selectableAllKeys(), "all"),
                      };
                    }
                    if (item === SELECTION_INVERT) {
                      return {
                        key: "invert",
                        text: props.tableLocale().selectInvert,
                        onSelect: () => {
                          const curPageSet = new Set(props.selectableCurrentKeys());
                          const curSelected = props.selectedRowKeys();
                          const curSet = props.selectedKeySet?.() ?? new Set(curSelected);
                          const otherPages = curSelected.filter((k) => !curPageSet.has(k));
                          const inv = props.selectableCurrentKeys().filter((k) => !curSet.has(k));
                          props.onUpdateSelection([...otherPages, ...inv], "invert");
                        },
                      };
                    }
                    if (item === SELECTION_NONE) {
                      return {
                        key: "none",
                        text: props.tableLocale().selectNone,
                        onSelect: () => props.onUpdateSelection([], "none"),
                      };
                    }
                    return item;
                  });
                };

                const headerCellBg = () => (isSorted() ? tt().headerSortActiveBg : tt().headerBg);

                const nextSortTooltipTitle = () => {
                  const c = col();
                  if (!c?.sorter) return undefined;
                  const dirs = c.sortDirections ?? tProps.sortDirections ?? ["ascend", "descend"];
                  const cur = curOrder();
                  const nextOrder: SortOrder = !cur
                    ? (dirs[0] ?? "ascend")
                    : dirs.indexOf(cur) >= 0 && dirs.indexOf(cur) < dirs.length - 1
                      ? dirs[dirs.indexOf(cur) + 1]
                      : null;
                  if (nextOrder === "ascend") return props.tableLocale().triggerAsc;
                  if (nextOrder === "descend") return props.tableLocale().triggerDesc;
                  return props.tableLocale().cancelSort;
                };

                const sorterTooltipCfg = (): (TooltipProps & { target?: "full-header" | "sorter-icon" }) | null => {
                  const rawCfg = col()?.showSorterTooltip ?? tProps.showSorterTooltip ?? true;
                  if (rawCfg === false || !col()?.sorter) return null;
                  if (typeof rawCfg === "object") return rawCfg as TooltipProps & { target?: "full-header" | "sorter-icon" };
                  return {};
                };
                const sorterTooltipTarget = () => sorterTooltipCfg()?.target ?? "full-header";

                const renderTitleInner = () => {
                  const t = hc().title;
                  const rawTitle =
                    typeof t === "function"
                      ? t({ sortOrder: curOrder(), sortColumn: col(), filters: props.activeFilters() })
                      : (t as JSX.Element);
                  if (tProps.headerCell && col()) {
                    const slotted = tProps.headerCell({
                      title: rawTitle,
                      column: col()!,
                      index: hc().leafStart,
                    });
                    if (slotted !== undefined) return renderNode(slotted, props.headerTextStyle());
                  }
                  return renderNode(rawTitle, props.headerTextStyle());
                };

                const sortTitleBox = (
                  <View
                    focusable={Boolean(col()?.sorter)}
                    focusVisibleStyle={
                      col()?.sorter
                        ? {
                            outlineWidth: 2,
                            outlineOffset: 1,
                            outlineColor: token().colorPrimaryBorder,
                            outlineStyle: "solid",
                          }
                        : undefined
                    }
                    onPress={col()?.sorter ? () => props.onToggleSort(col()!, hc().colKey) : undefined}
                    style={{
                      flex: 1,
                      width: "100%",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: justifyFor(col()?.align, "space-between"),
                      gap: 4,
                      flexShrink: 1,
                      cursor: col()?.sorter ? "pointer" : undefined,
                    }}
                  >
                    <View style={{ flexShrink: 1 }}>{renderTitleInner()}</View>
                    <If when={Boolean(col()?.sorter)}>
                      {(() => {
                        const iconInner = (
                          <If
                            when={Boolean(col()?.sortIcon)}
                            else={(() => {
                              const dirs = () => col()?.sortDirections ?? tProps.sortDirections ?? ["ascend", "descend"];
                              const hasAsc = () => dirs().includes("ascend");
                              const hasDesc = () => dirs().includes("descend");
                              return (
                                <View
                                  style={{
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                  }}
                                >
                                  <If when={hasAsc()}>
                                    <CaretUp size={12} color={curOrder() === "ascend" ? token().colorPrimary : tt().headerIconColor} />
                                  </If>
                                  <If when={hasDesc()}>
                                    <CaretDown
                                      size={12}
                                      color={curOrder() === "descend" ? token().colorPrimary : tt().headerIconColor}
                                      style={hasAsc() ? { marginTop: -3.6 } : undefined}
                                    />
                                  </If>
                                </View>
                              );
                            })()}
                          >
                            {() => renderNode(col()!.sortIcon!({ sortOrder: curOrder() }))}
                          </If>
                        );
                        if (!sorterTooltipCfg() || sorterTooltipTarget() !== "sorter-icon") {
                          return iconInner;
                        }
                        const { target: _target, ...ttProps } = sorterTooltipCfg() ?? {};
                        return (
                          <Tooltip title={nextSortTooltipTitle()} {...ttProps}>
                            {iconInner}
                          </Tooltip>
                        );
                      })()}
                    </If>
                  </View>
                );

                const cellAlign = () => {
                  if (isSelCol()) return tProps.rowSelection?.align ?? "center";
                  if (isExpCol()) return "center";
                  return col()?.align;
                };

                const isTopLeft = () => (opts ? Boolean(opts.isFirstCol) && rIdx() === 0 : cIdx() === 0 && rIdx() === 0);
                const isTopRight = () => (opts ? Boolean(opts.isLastCol) && rIdx() === 0 : cIdx() === rowLen() - 1 && rIdx() === 0);
                const showRightDivider = () => (opts ? !opts.isLastCol : cIdx() < rowLen() - 1);

                const hcStyle = mergeStyles(
                  {
                    position: "relative",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent:
                      isSelCol() || isExpCol()
                        ? justifyFor(cellAlign(), "center")
                        : justifyFor(col()?.align, "space-between"),
                    borderRightWidth: props.bordered() ? 1 : 0,
                    borderBottomWidth: opts?.borderBottom ? 1 : 0,
                    borderTopLeftRadius: isTopLeft() && !tProps.title ? tt().headerBorderRadius : 0,
                    borderTopRightRadius: isTopRight() && !tProps.title ? tt().headerBorderRadius : 0,
                    borderColor: tt().headerSplitColor,
                    backgroundColor: headerCellBg(),
                    gap: 6,
                    transitionProperty: "background-color",
                    transitionDuration: token().motion === false ? 0 : 200,
                  },
                  props.cellPad(),
                  isSelCol() || isExpCol() ? { paddingHorizontal: token().paddingXS } : undefined,
                  opts?.widthStyle ?? props.spanWidthStyle(hc().leafStart, hc().effectiveSpan),
                  props.headerFixedStyle(hc(), headerCellBg()),
                  props.semantic().styles.headerCell,
                  col()?.headerStyle,
                  hCellAttrs().style,
                );

                return (
                  <View
                    class={cx(getColClass(col()), hCellAttrs().class, hCellAttrs().className, props.semantic().classes.headerCell)}
                    onPress={
                      hCellAttrs().onPress || hCellAttrs().onClick
                        ? () => {
                            hCellAttrs().onPress?.();
                            hCellAttrs().onClick?.();
                          }
                        : undefined
                    }
                    onMouseEnter={hCellAttrs().onMouseEnter as ((e: unknown) => void) | undefined}
                    onMouseLeave={hCellAttrs().onMouseLeave as ((e: unknown) => void) | undefined}
                    onContextMenu={hCellAttrs().onContextMenu as ((e: unknown) => void) | undefined}
                    onLayout={
                      col()?.resizable
                        ? (e) => {
                            props.measuredColWidths.set(hc().colKey, Math.round(e.bounds.size.width));
                          }
                        : undefined
                    }
                    hoverStyle={col()?.sorter ? { backgroundColor: tt().headerSortHoverBg } : undefined}
                    style={hcStyle}
                  >
                    <If when={!props.bordered() && !isSorted() && showRightDivider()}>
                      <View
                        style={{
                          position: "absolute",
                          right: 0,
                          top: "50%",
                          transform: [{ translateY: -11 }],
                          width: 1,
                          height: 22,
                          backgroundColor: tt().headerSplitColor,
                          pointerEvents: "none",
                        }}
                      />
                    </If>
                    {/* Selection column header */}
                    <If when={isSelCol()}>
                      <If
                        when={tProps.rowSelection?.columnTitle !== undefined}
                        else={
                          <If
                            when={
                              (tProps.rowSelection?.type ?? "checkbox") === "checkbox" &&
                              !tProps.rowSelection?.hideSelectAll
                            }
                          >
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                              <TableCheckbox
                                checked={allChecked()}
                                indeterminate={someChecked()}
                                disabled={titleCbDisabled()}
                                accessibilityLabel={props.tableLocale().selectAll}
                                onPress={() => {
                                  const pageKeys = allPageKeys();
                                  if (allChecked()) {
                                    const rm = new Set(pageKeys);
                                    props.onUpdateSelection(
                                      props.selectedRowKeys().filter((k) => !rm.has(k)),
                                      "all",
                                    );
                                  } else {
                                    props.onUpdateSelection(
                                      Array.from(new Set([...props.selectedRowKeys(), ...pageKeys])),
                                      "all",
                                    );
                                  }
                                }}
                              />
                              <If when={Boolean(tProps.rowSelection?.selections)}>
                                <View
                                  ref={(el) => props.setSelectionAnchorRef(el)}
                                  role="button"
                                  focusable
                                  focusVisibleStyle={{
                                    outlineWidth: 2,
                                    outlineOffset: 1,
                                    outlineColor: token().colorPrimaryBorder,
                                    outlineStyle: "solid",
                                  }}
                                  accessibilityLabel={props.tableLocale().selectionMenu}
                                  onPress={() => props.setSelectionMenuOpen(!props.selectionMenuOpen())}
                                  style={{ padding: 2, borderRadius: token().borderRadiusXS, cursor: "pointer" }}
                                >
                                  <Down size={10} color={tt().headerIconColor} />
                                </View>
                                <PopupOverlay
                                  open={props.selectionMenuOpen()}
                                  anchor={props.selectionAnchorRef()}
                                  placement="bottomLeft"
                                  onPressOutside={() => props.setSelectionMenuOpen(false)}
                                  onCancel={() => props.setSelectionMenuOpen(false)}
                                >
                                  <View
                                    style={{
                                      minWidth: 140,
                                      padding: 4,
                                      borderRadius: token().borderRadiusLG,
                                      backgroundColor: tt().filterDropdownBg,
                                      boxShadow: token().boxShadowSecondary,
                                      borderWidth: token().isDark ? 1 : 0,
                                      borderColor: tt().borderColor,
                                    }}
                                  >
                                    <Each of={selectionDropdownItems()} key={(si) => si.key}>
                                      {(si) => (
                                        <View
                                          role="menuitem"
                                          onPress={() => {
                                            props.setSelectionMenuOpen(false);
                                            si().onSelect?.(props.selectableCurrentKeys());
                                          }}
                                          hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                                          style={{
                                            paddingHorizontal: 10,
                                            paddingVertical: 6,
                                            borderRadius: token().borderRadiusSM,
                                            cursor: "pointer",
                                          }}
                                        >
                                          {renderNode(si().text, {
                                            fontSize: props.cellFontSize(),
                                            color: token().colorText,
                                          })}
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
                        {renderNode(tProps.rowSelection?.columnTitle, props.headerTextStyle())}
                      </If>
                    </If>

                    {/* Expand column header */}
                    <If when={isExpCol()}>
                      <If
                        when={tProps.expandable?.columnTitle !== undefined}
                        else={
                          <If when={Boolean(tProps.expandable?.showExpandAll)}>
                            <View
                              role="button"
                              focusable
                              focusVisibleStyle={{
                                outlineWidth: 2,
                                outlineOffset: 1,
                                outlineColor: token().colorPrimaryBorder,
                                outlineStyle: "solid",
                              }}
                              accessibilityLabel={
                                allExpanded() ? props.tableLocale().collapseAll : props.tableLocale().expandAll
                              }
                              onPress={props.onToggleExpandAll}
                              hoverStyle={{ borderColor: token().colorPrimary }}
                              style={{
                                width: tt().expandIconSize,
                                height: tt().expandIconSize,
                                borderRadius: Math.max(2, token().borderRadiusSM - 2),
                                borderWidth: 1,
                                borderColor: tt().borderColor,
                                backgroundColor: tt().expandIconBg,
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                              }}
                            >
                              {allExpanded() ? <Minus size={10} color={token().colorTextSecondary} /> : <Plus size={10} color={token().colorTextSecondary} />}
                            </View>
                          </If>
                        }
                      >
                        {renderNode(tProps.expandable?.columnTitle, props.headerTextStyle())}
                      </If>
                    </If>

                    {/* Data column header */}
                    <If when={!isSelCol() && !isExpCol()}>
                      <If when={Boolean(sorterTooltipCfg()) && sorterTooltipTarget() !== "sorter-icon"} else={sortTitleBox}>
                        {() => {
                          const { target: _target, ...ttProps } = sorterTooltipCfg() ?? {};
                          return (
                            <View style={{ flex: 1, flexShrink: 1, minWidth: 0 }}>
                              <Tooltip
                                title={nextSortTooltipTitle()}
                                style={{ width: "100%" }}
                                {...ttProps}
                              >
                                {sortTitleBox}
                              </Tooltip>
                            </View>
                          );
                        }}
                      </If>

                      <If when={hasFilters()}>
                        <TableFilterTrigger
                          col={col()!}
                          colKey={hc().colKey}
                          prefixCls={props.prefixCls()}
                          activeValue={props.activeFilters()[hc().colKey]}
                          isOpen={props.openFilterCol() === hc().colKey}
                          onOpenChange={(open) => props.setOpenFilterCol(open ? hc().colKey : null)}
                          onCommit={(nextVals, shouldClose) => props.onFilterCommit(hc().colKey, nextVals, shouldClose)}
                          tableLocale={props.tableLocale()}
                          tableTokens={tt()}
                        />
                      </If>

                      <If when={Boolean(col()?.resizable)}>
                        <ResizableHandle
                          col={col()!}
                          colKey={hc().colKey}
                          getCurrentWidth={() => {
                            const ov = props.colWidthOverrides()[hc().colKey];
                            if (ov !== undefined) return ov;
                            if (typeof col()?.width === "number") return col()!.width as number;
                            return props.measuredColWidths.get(hc().colKey) ?? 120;
                          }}
                          onResize={(nextW) => props.onResizeColumn(col()!, hc().colKey, nextW)}
                          borderColor={tt().headerSplitColor}
                          activeColor={token().colorPrimary}
                        />
                      </If>
                    </If>
                  </View>
                );
  };

  const getPctWidth = (w: ViewStyle): number | undefined => {
    if (typeof w.width === "string" && w.width.endsWith("%")) {
      const n = parseFloat(w.width);
      return Number.isFinite(n) && n > 0 ? n : undefined;
    }
    return undefined;
  };

  const treeSpanWidth = (
    hc: ResolvedHeaderCell<RecordType>,
    parentPct?: number,
  ): { style: ViewStyle; ownPct?: number } => {
    const base = props.spanWidthStyle(hc.leafStart, hc.effectiveSpan);
    const pct = getPctWidth(base);
    if (pct !== undefined && parentPct !== undefined && parentPct > 0) {
      return {
        style: { width: `${(pct / parentPct) * 100}%` as `${number}%`, flexShrink: 0 },
        ownPct: pct,
      };
    }
    return { style: base, ownPct: pct };
  };

  const renderTreeRange = (
    rows: ResolvedHeaderCell<RecordType>[][],
    rIdx: number,
    startLeaf: number,
    endLeaf: number,
    totalLeaves: number,
    parentPct?: number,
  ): JSX.Element => {
    const row = rows[rIdx];
    if (!row) return null;
    const cells = row.filter((hc) => hc.leafStart >= startLeaf && hc.leafStart < endLeaf);
    return (
      <Each of={cells} key={(hc) => `${hc.colKey}-${rIdx}`}>
        {(hc, cIdx) => {
          const isBottom = () => rIdx + hc().rowSpan >= rows.length;
          const isFirstCol = () => hc().leafStart === 0;
          const isLastCol = () => hc().leafStart + hc().leafCount >= totalLeaves;
          const wInfo = () => treeSpanWidth(hc(), parentPct);
          return (
            <If
              when={isBottom()}
              else={
                <View style={mergeStyles({ flexDirection: "column", alignItems: "stretch" }, wInfo().style)}>
                  {renderHeaderCell(hc, () => rIdx, cIdx, () => cells.length, {
                    widthStyle: { width: "100%" },
                    isFirstCol: isFirstCol(),
                    isLastCol: isLastCol(),
                    borderBottom: true,
                  })}
                  <View style={{ flexDirection: "row", alignItems: "stretch", flex: 1 }}>
                    {renderTreeRange(
                      rows,
                      rIdx + hc().rowSpan,
                      hc().leafStart,
                      hc().leafStart + hc().leafCount,
                      totalLeaves,
                      wInfo().ownPct,
                    )}
                  </View>
                </View>
              }
            >
              {renderHeaderCell(hc, () => rIdx, cIdx, () => cells.length, {
                widthStyle: wInfo().style,
                isFirstCol: isFirstCol(),
                isLastCol: isLastCol(),
              })}
            </If>
          );
        }}
      </Each>
    );
  };

  const headerContent = (
    <If
      when={props.resolvedHeaderRows().length > 1}
      else={
        <Each of={props.resolvedHeaderRows()} key={(_, rIdx) => rIdx}>
          {(hRow, rIdx) => {
            const rowCols = hRow()
              .map((hc) => hc.col)
              .filter((c): c is ColumnType<RecordType> => Boolean(c));
            const hRowAttrs = tProps.onHeaderRow?.(rowCols, rIdx()) ?? {};

            return (
              <View
                class={cx(hRowAttrs.class, hRowAttrs.className, props.semantic().classes.headerRow)}
                onPress={
                  hRowAttrs.onPress || hRowAttrs.onClick
                    ? () => {
                        hRowAttrs.onPress?.();
                        hRowAttrs.onClick?.();
                      }
                    : undefined
                }
                onMouseEnter={hRowAttrs.onMouseEnter as ((e: unknown) => void) | undefined}
                onMouseLeave={hRowAttrs.onMouseLeave as ((e: unknown) => void) | undefined}
                onContextMenu={hRowAttrs.onContextMenu as ((e: unknown) => void) | undefined}
                style={mergeStyles(
                  {
                    flexDirection: "row",
                    alignItems: "stretch",
                    borderTopWidth: rIdx() > 0 && props.bordered() ? 1 : 0,
                    borderColor: tt().borderColor,
                  },
                  props.semantic().styles.headerRow,
                  hRowAttrs.style,
                )}
              >
                <Each of={hRow()} key={(hc) => `${hc.colKey}-${rIdx()}`}>
                  {(hc, cIdx) => renderHeaderCell(hc, rIdx, cIdx, () => hRow().length)}
                </Each>
              </View>
            );
          }}
        </Each>
      }
    >
      {() => {
        const rows = props.resolvedHeaderRows();
        const totalLeaves = rows.reduce(
          (max, r) => Math.max(max, r.reduce((m, c) => Math.max(m, c.leafStart + c.leafCount), 0)),
          0,
        );
        const topCols = (rows[0] ?? [])
          .map((hc) => hc.col)
          .filter((c): c is ColumnType<RecordType> => Boolean(c));
        const hRowAttrs = tProps.onHeaderRow?.(topCols, 0) ?? {};
        return (
          <View
            class={cx(hRowAttrs.class, hRowAttrs.className, props.semantic().classes.headerRow)}
            onPress={
              hRowAttrs.onPress || hRowAttrs.onClick
                ? () => {
                    hRowAttrs.onPress?.();
                    hRowAttrs.onClick?.();
                  }
                : undefined
            }
            onMouseEnter={hRowAttrs.onMouseEnter as ((e: unknown) => void) | undefined}
            onMouseLeave={hRowAttrs.onMouseLeave as ((e: unknown) => void) | undefined}
            onContextMenu={hRowAttrs.onContextMenu as ((e: unknown) => void) | undefined}
            style={mergeStyles(
              { flexDirection: "row", alignItems: "stretch" },
              props.semantic().styles.headerRow,
              hRowAttrs.style,
            )}
          >
            {renderTreeRange(rows, 0, 0, totalLeaves, totalLeaves)}
          </View>
        );
      }}
    </If>
  );

  const headerStyle = () =>
    mergeStyles(
      {
        backgroundColor: tt().headerBg,
        borderBottomWidth: 1,
        borderColor: tt().borderColor,
        borderTopLeftRadius: tProps.title ? 0 : tt().headerBorderRadius,
        borderTopRightRadius: tProps.title ? 0 : tt().headerBorderRadius,
        position: props.stickyCfg() ? "sticky" : "relative",
        top: props.stickyCfg() ? (props.stickyCfg()!.offsetHeader ?? 0) : undefined,
        zIndex: props.stickyCfg() ? 6 : undefined,
      },
      props.semantic().styles.headerWrapper,
    );

  const CustomHeaderWrapper = tProps.components?.header?.wrapper;
  if (CustomHeaderWrapper) {
    return (
      <CustomHeaderWrapper class={props.semantic().classes.headerWrapper} style={headerStyle()}>
        {headerContent}
      </CustomHeaderWrapper>
    );
  }

  return (
    <View class={props.semantic().classes.headerWrapper} style={headerStyle()}>
      {headerContent}
    </View>
  );
}
