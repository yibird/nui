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

  const headerContent = (
    <Each of={props.resolvedHeaderRows()} key={(_, rIdx) => rIdx}>
      {(hRow, rIdx) => {
        const rowCols = hRow()
          .map((hc) => hc.col)
          .filter((c): c is ColumnType<RecordType> => Boolean(c));
        const hRowAttrs = tProps.onHeaderRow?.(rowCols, rIdx()) ?? {};

        return (
          <View
            class={cx(hRowAttrs.class, hRowAttrs.className, props.semantic().classes.headerRow)}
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
              {(hc, cIdx) => {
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

                const sorterTooltipCfg = (): TooltipProps | null => {
                  const rawCfg = col()?.showSorterTooltip ?? tProps.showSorterTooltip ?? true;
                  if (rawCfg === false || !col()?.sorter) return null;
                  if (typeof rawCfg === "object") return rawCfg;
                  return {};
                };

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
                    onPress={col()?.sorter ? () => props.onToggleSort(col()!, hc().colKey) : undefined}
                    style={{
                      flex: 1,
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
                      <If
                        when={Boolean(col()?.sortIcon)}
                        else={
                          <View
                            style={{
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                                <CaretUp size={12} color={curOrder() === "ascend" ? token().colorPrimary : tt().headerIconColor} />
                                <CaretDown size={12} color={curOrder() === "descend" ? token().colorPrimary : tt().headerIconColor} style={{ marginTop: -3.6 }} />
                          </View>
                        }
                      >
                        {() => renderNode(col()!.sortIcon!({ sortOrder: curOrder() }))}
                      </If>
                    </If>
                  </View>
                );

                const cellAlign = () => {
                  if (isSelCol()) return tProps.rowSelection?.align ?? "center";
                  if (isExpCol()) return "center";
                  return col()?.align;
                };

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
                    borderColor: tt().headerSplitColor,
                    backgroundColor: headerCellBg(),
                    gap: 6,
                    transitionProperty: "background-color",
                    transitionDuration: 200,
                  },
                  props.cellPad(),
                  props.spanWidthStyle(hc().leafStart, hc().effectiveSpan),
                  props.headerFixedStyle(hc(), headerCellBg()),
                  props.semantic().styles.headerCell,
                  col()?.headerStyle,
                  hCellAttrs().style,
                );

                return (
                  <View
                    class={cx(getColClass(col()), hCellAttrs().class, hCellAttrs().className, props.semantic().classes.headerCell)}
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
                    <If when={!props.bordered() && !isSorted() && cIdx() < hRow().length - 1}>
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
                                      "none",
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
                                  accessibilityLabel={props.tableLocale().selectionMenu}
                                  onPress={() => props.setSelectionMenuOpen(!props.selectionMenuOpen())}
                                  style={{ padding: 2, cursor: "pointer" }}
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
                                            si().onSelect?.(props.selectedRowKeys());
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
                      <If when={Boolean(sorterTooltipCfg())} else={sortTitleBox}>
                        {() => (
                          <View style={{ flex: 1, flexShrink: 1 }}>
                            <Tooltip
                              title={nextSortTooltipTitle()}
                              {...(sorterTooltipCfg() ?? {})}
                            >
                              {sortTitleBox}
                            </Tooltip>
                          </View>
                        )}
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
              }}
            </Each>
          </View>
        );
      }}
    </Each>
  );

  const headerStyle = () =>
    mergeStyles(
      {
        backgroundColor: tt().headerBg,
        borderBottomWidth: 1,
        borderColor: tt().borderColor,
        borderTopLeftRadius: tProps.title ? 0 : tt().headerBorderRadius,
        borderTopRightRadius: tProps.title ? 0 : tt().headerBorderRadius,
        overflow: "hidden",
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
