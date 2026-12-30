import { computed, signal, Text, View } from "nsh";
import type { JSX, TextStyle, ViewStyle } from "nsh";
import { computeFixedVirtualRange } from "../_components";
import { renderNode } from "../_utils/render";
import { cx, mergeStyles } from "../_utils/style";
import { Minus, Plus } from "../_icons";
import { useConfig } from "../config-provider";
import { Empty } from "../empty";
import { Tooltip } from "../tooltip";
import { useToken } from "../../theme";
import type { Locale } from "../../locale";
import { TableCheckbox, TableRadio } from "./controls";
import type { CellAttributes, Key, SortOrder, TableProps } from "./types";
import {
  getByDataIndex,
  getColClass,
  type InternalLeaf,
  type resolveTableSemantic,
  type resolveTableTokens,
} from "./utils";

type TableSemantic = ReturnType<typeof resolveTableSemantic>;
type TableTokens = ReturnType<typeof resolveTableTokens>;

export interface TableDisplayEntry<RecordType> {
  record: RecordType;
  key: Key;
  index: number;
  indent: number;
  hasChildren: boolean;
}

const alignItemsFor = (align?: "left" | "center" | "right"): ViewStyle["alignItems"] =>
  align === "center" ? "center" : align === "right" ? "flex-end" : "flex-start";

export interface TableBodyProps<RecordType extends Record<string, unknown>> {
  tableProps: TableProps<RecordType>;
  tableTokens: () => TableTokens;
  tableLocale: () => Locale["Table"];
  semantic: () => TableSemantic;
  bordered: () => boolean;
  rowHoverable: () => boolean;
  hasExpandCol: () => boolean;
  hasTreeChildren: () => boolean;
  cellFontSize: () => number;
  cellPad: () => ViewStyle;
  cellTextStyle: () => TextStyle;
  estimatedRowHeight: () => number;
  scrollY: () => number;
  vViewportH: () => number;
  leaves: () => InternalLeaf<RecordType>[];
  displayEntries: () => TableDisplayEntry<RecordType>[];
  enableRowSpan: () => boolean;
  rowHeights: () => Record<number, number>;
  onMeasureRowHeight: (visualIdx: number, h: number) => void;
  selectedRowKeys: () => Key[];
  selectedKeySet: () => Set<Key>;
  expandedRowKeys: () => Key[];
  expandedKeySet: () => Set<Key>;
  getSorterOrderFor: (colKey: string) => SortOrder;
  leafWidthStyle: (leaf: InternalLeaf<RecordType>) => ViewStyle;
  spanWidthStyle: (startIdx: number, spanCount: number) => ViewStyle;
  leafFixedStyle: (leaf: InternalLeaf<RecordType>, bgColor: string, zIndex: number) => ViewStyle;
  isRowDisabled: (rec: RecordType) => boolean;
  isTreeRowIndeterminate: (record: RecordType, key: Key) => boolean;
  canExpandRecord: (record: RecordType, hasChildren: boolean) => boolean;
  onToggleRowSelection: (record: RecordType, key: Key, isCurrentlySelected: boolean) => void;
  onToggleExpandRow: (record: RecordType, key: Key) => void;
}

export function TableBody<RecordType extends Record<string, unknown>>(
  props: TableBodyProps<RecordType>,
): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const tProps = props.tableProps;

  const renderExpandButton = (record: RecordType, key: Key, hasChildren: boolean) => {
    const isExpanded = props.expandedKeySet().has(key);
    const expandable = props.canExpandRecord(record, hasChildren);
    const customIcon = tProps.expandable?.expandIcon ?? tProps.components?.ExpandIcon;
    if (customIcon) {
      return renderNode(
        customIcon({
          expanded: isExpanded,
          record,
          expandable,
          onExpand: () => props.onToggleExpandRow(record, key),
        }),
      );
    }
    const sz = props.tableTokens().expandIconSize;
    return (
      <View
        role="button"
        focusable
        focusVisibleStyle={{
          outlineWidth: 2,
          outlineOffset: 1,
          outlineColor: token().colorPrimaryBorder,
          outlineStyle: "solid",
        }}
        accessibilityLabel={isExpanded ? props.tableLocale().collapse : props.tableLocale().expand}
        onPress={() => props.onToggleExpandRow(record, key)}
        hoverStyle={{ borderColor: token().colorPrimary }}
        style={{
          width: sz,
          height: sz,
          borderRadius: Math.max(2, token().borderRadiusSM - 2),
          borderWidth: 1,
          borderColor: props.tableTokens().borderColor,
          backgroundColor: props.tableTokens().expandIconBg,
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          flexShrink: 0,
          transitionProperty: "background-color, border-color",
          transitionDuration: token().motion === false ? 0 : 300,
        }}
      >
        {isExpanded ? <Minus size={10} color={token().colorTextSecondary} /> : <Plus size={10} color={token().colorTextSecondary} />}
      </View>
    );
  };

  const renderEmptyState = () => {
    const localeEmpty = tProps.locale?.emptyText;
    const customEmpty =
      tProps.emptyText ??
      (localeEmpty !== undefined && typeof localeEmpty !== "string" ? localeEmpty : undefined) ??
      cfg.renderEmpty()?.("Table");
    return (
      <View
        style={{
          paddingVertical: 32,
          paddingHorizontal: 16,
          alignItems: "center",
          justifyContent: "center",
          borderBottomWidth: 1,
          borderRightWidth: props.bordered() ? 1 : 0,
          borderColor: props.tableTokens().borderColor,
          backgroundColor: token().colorBgContainer,
        }}
      >
        <If
          when={customEmpty !== undefined}
          else={
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={props.tableLocale().emptyText}
              style={{ paddingVertical: 8 }}
            />
          }
        >
          {renderNode(customEmpty, {
            fontSize: props.cellFontSize(),
            color: token().colorTextDescription,
          })}
        </If>
      </View>
    );
  };

  const renderRowItem = (
    entry: TableDisplayEntry<RecordType>,
    visualIdx: number,
    totalVisual: number,
    enableRowSpan: boolean,
  ) => {
    const tt = props.tableTokens();
    const isSelected = () => props.selectedKeySet().has(entry.key);
    const isExpanded = () => props.expandedKeySet().has(entry.key);
    const canExpand = () => props.canExpandRecord(entry.record, entry.hasChildren);
    const rowAttrs = () => tProps.onRow?.(entry.record, entry.index) ?? {};
    const extraRowClass = () =>
      typeof tProps.rowClassName === "function"
        ? tProps.rowClassName(entry.record, entry.index)
        : tProps.rowClassName;

    const rowBg = () => (isSelected() ? tt.rowSelectedBg : token().colorBgContainer);
    const hoverBg = () =>
      props.rowHoverable() ? (isSelected() ? tt.rowSelectedHoverBg : tt.rowHoverBg) : rowBg();

    const firstDataLeafIdx = () => props.leaves().findIndex((l) => l.kind === "data");

    const expandedOffsetW = () => {
      const n = tProps.expandable?.expandedRowOffset ?? 0;
      if (n <= 0) return 0;
      return props
        .leaves()
        .slice(0, n)
        .reduce((sum, l) => sum + (typeof l.width === "number" ? l.width : 80), 0);
    };

    const leaves = props.leaves();
    const cellsToRender: Array<{
      leaf: InternalLeaf<RecordType>;
      leafIdx: number;
      cellAttrs: CellAttributes;
      colSpan: number;
      rowSpan: number;
    }> = [];
    let skipCols = 0;
    for (let i = 0; i < leaves.length; i += 1) {
      if (skipCols > 0) {
        skipCols -= 1;
        continue;
      }
      const lf = leaves[i];
      const attrs: CellAttributes =
        lf.kind === "selection"
          ? (tProps.rowSelection?.onCell?.(entry.record, entry.index) ?? {})
          : lf.kind === "data" && lf.col?.onCell
            ? (lf.col.onCell(entry.record, entry.index) ?? {})
            : {};
      const cs = attrs.colSpan !== undefined ? attrs.colSpan : 1;
      const rs = attrs.rowSpan !== undefined ? attrs.rowSpan : 1;
      if (cs === 0) continue;
      cellsToRender.push({ leaf: lf, leafIdx: i, cellAttrs: attrs, colSpan: cs, rowSpan: rs });
      if (cs > 1) skipCols = cs - 1;
    }

    const hasFixedInRow = cellsToRender.some((c) => Boolean(c.leaf.fixed));
    const rowHovered = hasFixedInRow ? signal(false) : null;
    const rowContent = (
      <View
        class={cx(extraRowClass(), rowAttrs().class, rowAttrs().className, props.semantic().classes.bodyRow)}
        onLayout={
          enableRowSpan
            ? (e) => {
                const h = Math.round(e.bounds.size.height);
                if (h > 0 && props.rowHeights()[visualIdx] !== h) {
                  props.onMeasureRowHeight(visualIdx, h);
                }
              }
            : undefined
        }
        onPress={
          (tProps.expandable?.expandRowByClick && canExpand()) || rowAttrs().onPress || rowAttrs().onClick
            ? () => {
                if (tProps.expandable?.expandRowByClick && canExpand()) {
                  props.onToggleExpandRow(entry.record, entry.key);
                }
                rowAttrs().onPress?.();
                rowAttrs().onClick?.();
              }
            : undefined
        }
        onMouseEnter={
          rowHovered
            ? (e) => {
                rowHovered.set(true);
                (rowAttrs().onMouseEnter as ((ev: unknown) => void) | undefined)?.(e);
              }
            : (rowAttrs().onMouseEnter as ((e: unknown) => void) | undefined)
        }
        onMouseLeave={
          rowHovered
            ? (e) => {
                rowHovered.set(false);
                (rowAttrs().onMouseLeave as ((ev: unknown) => void) | undefined)?.(e);
              }
            : (rowAttrs().onMouseLeave as ((e: unknown) => void) | undefined)
        }
        onContextMenu={rowAttrs().onContextMenu as ((e: unknown) => void) | undefined}
        hoverStyle={props.rowHoverable() ? { backgroundColor: hoverBg() } : undefined}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "stretch",
            backgroundColor: rowBg(),
            borderBottomWidth: 1,
            borderColor: tt.borderColor,
            minHeight: tProps.virtual ? props.estimatedRowHeight() : undefined,
            zIndex: enableRowSpan ? totalVisual - visualIdx : undefined,
            overflow: enableRowSpan ? "visible" : undefined,
            transitionProperty: "background-color",
            transitionDuration: token().motion === false ? 0 : 200,
          },
          props.semantic().styles.bodyRow,
          rowAttrs().style,
        )}
      >
        {cellsToRender.map(({ leaf, leafIdx, cellAttrs, colSpan, rowSpan }) => {
          const cbDisabled = () => props.isRowDisabled(entry.record);
          const isSortedCol = () => leaf.kind === "data" && props.getSorterOrderFor(leaf.colKey) !== null;
          const baseCellBg = () => {
            if (rowHovered && props.rowHoverable() && rowHovered()) return hoverBg();
            if (isSelected()) return tt.rowSelectedBg;
            if (isSortedCol()) return tt.bodySortBg;
            return token().colorBgContainer;
          };

          const widthStyle =
            colSpan > 1 ? props.spanWidthStyle(leafIdx, colSpan) : props.leafWidthStyle(leaf);

          if (rowSpan === 0) {
            return (
              <View
                style={mergeStyles(widthStyle, {
                  backgroundColor: "transparent",
                  borderRightWidth: 0,
                })}
              />
            );
          }

          const renderInnerContent = () => {
            if (leaf.kind === "selection") {
              const origin =
                (tProps.rowSelection?.type ?? "checkbox") === "radio" ? (
                  <TableRadio
                    checked={isSelected()}
                    disabled={cbDisabled()}
                    accessibilityLabel={props.tableLocale().selectRow}
                    onPress={() => props.onToggleRowSelection(entry.record, entry.key, isSelected())}
                  />
                ) : (
                  <TableCheckbox
                    checked={isSelected()}
                    indeterminate={props.isTreeRowIndeterminate(entry.record, entry.key)}
                    disabled={cbDisabled()}
                    accessibilityLabel={props.tableLocale().selectRow}
                    onPress={() => props.onToggleRowSelection(entry.record, entry.key, isSelected())}
                  />
                );
              return tProps.rowSelection?.renderCell
                ? renderNode(
                    tProps.rowSelection.renderCell(isSelected(), entry.record, entry.index, origin),
                    props.cellTextStyle(),
                  )
                : origin;
            }

            if (leaf.kind === "expand") {
              const hasCustomExpandIcon = Boolean(tProps.expandable?.expandIcon ?? tProps.components?.ExpandIcon);
              return canExpand() || hasCustomExpandIcon
                ? renderExpandButton(entry.record, entry.key, entry.hasChildren)
                : null;
            }

            const col = leaf.col!;
            const val = getByDataIndex(entry.record, col.dataIndex);
            let rendered: JSX.Element;
            if (tProps.bodyCell) {
              const slotOut = tProps.bodyCell({
                text: val,
                value: val,
                record: entry.record,
                index: entry.index,
                column: col,
              });
              rendered =
                slotOut !== undefined
                  ? slotOut
                  : col.customRender
                    ? col.customRender({ text: val, value: val, record: entry.record, index: entry.index, column: col })
                    : col.render
                      ? col.render(val, entry.record, entry.index)
                      : val !== undefined && val !== null
                        ? String(val)
                        : "";
            } else {
              rendered = col.customRender
                ? col.customRender({ text: val, value: val, record: entry.record, index: entry.index, column: col })
                : col.render
                  ? col.render(val, entry.record, entry.index)
                  : val !== undefined && val !== null
                    ? String(val)
                    : "";
            }

            const isFirstData = leafIdx === firstDataLeafIdx();
            const showInlineTreeExpand = isFirstData && !props.hasExpandCol() && props.hasTreeChildren();
            const indentPx = isFirstData && entry.indent > 0 ? entry.indent * (tProps.expandable?.indentSize ?? 15) : 0;
            const showDefaultEllipsisTooltip =
              col.ellipsis === true || (typeof col.ellipsis === "object" && col.ellipsis.showTitle !== false);

            const contentNode =
              col.ellipsis && (typeof rendered === "string" || typeof rendered === "number") ? (
                showDefaultEllipsisTooltip ? (
                  <Tooltip
                    title={String(rendered)}
                    style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}
                  >
                    <Text
                      style={mergeStyles(props.cellTextStyle(), {
                        numberOfLines: 1,
                        textOverflow: "ellipsis",
                        width: "100%",
                        flexShrink: 1,
                      })}
                    >
                      {String(rendered)}
                    </Text>
                  </Tooltip>
                ) : (
                  <Text
                    style={mergeStyles(props.cellTextStyle(), {
                      numberOfLines: 1,
                      textOverflow: "ellipsis",
                      width: "100%",
                      flexShrink: 1,
                    })}
                  >
                    {String(rendered)}
                  </Text>
                )
              ) : (
                renderNode(rendered, props.cellTextStyle())
              );

            if (!showInlineTreeExpand && indentPx === 0) {
              return (
                <View style={{ width: "100%", maxWidth: "100%", minWidth: 0, flexShrink: 1 }}>
                  {contentNode}
                </View>
              );
            }

            return (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  paddingLeft: indentPx,
                  width: "100%",
                  maxWidth: "100%",
                  minWidth: 0,
                  flexShrink: 1,
                }}
              >
                <If when={showInlineTreeExpand}>
                  {entry.hasChildren ? (
                    renderExpandButton(entry.record, entry.key, true)
                  ) : (
                    <View style={{ width: tt.expandIconSize, flexShrink: 0 }} />
                  )}
                </If>
                <View style={{ flex: 1, minWidth: 0, flexShrink: 1, maxWidth: "100%" }}>{contentNode}</View>
              </View>
            );
          };

          const effectiveAlign =
            leaf.kind === "selection"
              ? (tProps.rowSelection?.align ?? "center")
              : leaf.kind === "expand"
                ? "center"
                : leaf.col?.align;

          const baseStyle = mergeStyles(
            {
              justifyContent: "center",
              alignItems:
                leaf.kind === "selection" || leaf.kind === "expand"
                  ? effectiveAlign === "left"
                    ? "flex-start"
                    : effectiveAlign === "right"
                      ? "flex-end"
                      : "center"
                  : alignItemsFor(effectiveAlign),
              borderRightWidth: props.bordered() ? 1 : 0,
              borderColor: tt.borderColor,
              backgroundColor: leaf.fixed || isSortedCol() ? baseCellBg() : undefined,
              overflow: "hidden",
            },
            props.cellPad(),
            leaf.kind === "selection" || leaf.kind === "expand" ? { paddingHorizontal: token().paddingXS } : undefined,
            widthStyle,
            props.leafFixedStyle(leaf, baseCellBg(), leaf.fixed ? 2 : 0),
            props.semantic().styles.bodyCell,
            leaf.col?.cellStyle,
            cellAttrs.style,
          );

          const cellBody = (
            <View
              class={cx(getColClass(leaf.col), cellAttrs.class, cellAttrs.className, props.semantic().classes.bodyCell)}
              onPress={
                cellAttrs.onPress || cellAttrs.onClick
                  ? () => {
                      cellAttrs.onPress?.();
                      cellAttrs.onClick?.();
                    }
                  : undefined
              }
              onMouseEnter={cellAttrs.onMouseEnter as ((e: unknown) => void) | undefined}
              onMouseLeave={cellAttrs.onMouseLeave as ((e: unknown) => void) | undefined}
              onContextMenu={cellAttrs.onContextMenu as ((e: unknown) => void) | undefined}
              style={baseStyle}
            >
              {renderInnerContent()}
            </View>
          );

          if (enableRowSpan && rowSpan > 1) {
            const spanHeight = () => {
              const hs = props.rowHeights();
              let total = 0;
              for (let k = 0; k < rowSpan; k += 1) {
                total += hs[visualIdx + k] ?? props.estimatedRowHeight();
              }
              return total;
            };
            return (
              <View
                style={mergeStyles(
                  widthStyle,
                  { position: "relative", zIndex: leaf.fixed ? 4 : 3, overflow: "visible" },
                  props.leafFixedStyle(leaf, baseCellBg(), leaf.fixed ? 4 : 3),
                )}
              >
                <View
                  class={cx(getColClass(leaf.col), cellAttrs.class, cellAttrs.className, props.semantic().classes.bodyCell)}
                  onPress={
                    cellAttrs.onPress || cellAttrs.onClick
                      ? () => {
                          cellAttrs.onPress?.();
                          cellAttrs.onClick?.();
                        }
                      : undefined
                  }
                  onMouseEnter={cellAttrs.onMouseEnter as ((e: unknown) => void) | undefined}
                  onMouseLeave={cellAttrs.onMouseLeave as ((e: unknown) => void) | undefined}
                  onContextMenu={cellAttrs.onContextMenu as ((e: unknown) => void) | undefined}
                  style={mergeStyles(
                    {
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: spanHeight(),
                      justifyContent: "center",
                      alignItems: alignItemsFor(effectiveAlign),
                      borderRightWidth: props.bordered() ? 1 : 0,
                      borderBottomWidth: 1,
                      borderColor: tt.borderColor,
                      backgroundColor: baseCellBg(),
                      zIndex: leaf.fixed ? 4 : 3,
                    },
                    props.cellPad(),
                    leaf.kind === "selection" || leaf.kind === "expand" ? { paddingHorizontal: token().paddingXS } : undefined,
                    props.semantic().styles.bodyCell,
                    leaf.col?.cellStyle,
                    cellAttrs.style,
                  )}
                >
                  {renderInnerContent()}
                </View>
              </View>
            );
          }

          if (tProps.components?.body?.cell) {
            const CustomCell = tProps.components.body.cell;
            return (
              <CustomCell
                {...cellAttrs}
                style={baseStyle}
                class={cx(getColClass(leaf.col), cellAttrs.class, cellAttrs.className, props.semantic().classes.bodyCell)}
                record={entry.record}
                index={entry.index}
                column={leaf.col}
              >
                {renderInnerContent()}
              </CustomCell>
            );
          }

          return cellBody;
        })}
      </View>
    );

    const CustomBodyRow = tProps.components?.body?.row;
    const wrappedRow = CustomBodyRow ? (
      <CustomBodyRow
        {...rowAttrs()}
        record={entry.record}
        index={entry.index}
        data-row-key={entry.key}
      >
        {rowContent}
      </CustomBodyRow>
    ) : (
      rowContent
    );

    const expClass = () =>
      typeof tProps.expandable?.expandedRowClassName === "function"
        ? tProps.expandable.expandedRowClassName(entry.record, entry.index, entry.indent)
        : tProps.expandable?.expandedRowClassName;

    const shouldRenderExpanded = () =>
      Boolean(tProps.expandable?.expandedRowRender) && (isExpanded() || Boolean(tProps.expandable?.forceRender));

    return (
      <View>
        {wrappedRow}

        <If when={shouldRenderExpanded()}>
          <View
            class={expClass()}
            style={{
              display: isExpanded() ? "flex" : "none",
              paddingLeft: Number(props.cellPad().paddingLeft ?? props.cellPad().paddingHorizontal ?? 16) + expandedOffsetW(),
              paddingRight: props.cellPad().paddingRight ?? props.cellPad().paddingHorizontal ?? 16,
              paddingVertical: props.cellPad().paddingVertical ?? 12,
              backgroundColor: tt.rowExpandedBg,
              borderBottomWidth: 1,
              borderRightWidth: props.bordered() ? 1 : 0,
              borderColor: tt.borderColor,
            }}
          >
            {renderNode(
              tProps.expandable!.expandedRowRender!(entry.record, entry.index, entry.indent, isExpanded()),
              props.cellTextStyle(),
            )}
          </View>
        </If>
      </View>
    );
  };

  const virtualRange = computed(
    () => {
      const entries = props.displayEntries();
      const estH = props.estimatedRowHeight();
      const viewH =
        props.vViewportH() > 0
          ? props.vViewportH()
          : typeof tProps.scroll?.y === "number"
            ? tProps.scroll.y
            : 400;
      return computeFixedVirtualRange(entries.length, estH, props.scrollY(), viewH, 6);
    },
    {
      equals: (a, b) =>
        a.startIndex === b.startIndex &&
        a.endIndex === b.endIndex &&
        a.topSpacer === b.topSpacer &&
        a.bottomSpacer === b.bottomSpacer &&
        a.totalSize === b.totalSize,
    },
  );

  const renderContent = () => {
    const entries = props.displayEntries();
    const enableRS = props.enableRowSpan();

    if (entries.length === 0) {
      return renderEmptyState();
    }

    if (tProps.virtual && tProps.scroll?.y !== undefined) {
      const range = virtualRange();
      const visibleSlice = entries.slice(range.startIndex, range.endIndex);

      return (
        <>
          <If when={range.topSpacer > 0}>
            <View style={{ height: range.topSpacer }} />
          </If>
          <Each of={visibleSlice} key={(e) => e.key}>
            {(e, localIdx) => renderRowItem(e(), range.startIndex + localIdx(), entries.length, false)}
          </Each>
          <If when={range.bottomSpacer > 0}>
            <View style={{ height: range.bottomSpacer }} />
          </If>
        </>
      );
    }

    return (
      <Each of={entries} key={(entry) => entry.key}>
        {(entry, idx) => renderRowItem(entry(), idx(), entries.length, enableRS)}
      </Each>
    );
  };

  const CustomBodyWrapper = tProps.components?.body?.wrapper;
  if (CustomBodyWrapper) {
    return (
      <CustomBodyWrapper class={props.semantic().classes.bodyWrapper} style={props.semantic().styles.bodyWrapper}>
        {renderContent}
      </CustomBodyWrapper>
    );
  }

  return (
    <View class={props.semantic().classes.bodyWrapper} style={props.semantic().styles.bodyWrapper}>
      {renderContent}
    </View>
  );
}
