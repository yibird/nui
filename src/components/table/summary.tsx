import { cleanup, computed, context, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import type { ColumnType } from "./types";
import type { InternalLeaf } from "./utils";

export interface TableColumnCollector {
  register: (col: ColumnType<Record<string, unknown>>) => () => void;
}

export const TableColumnContext = context<TableColumnCollector | null>(null);

export interface SummaryContextValue {
  leaves: () => InternalLeaf<Record<string, unknown>>[];
  bordered: () => boolean;
  borderColor: () => string;
  bgColor: () => string;
  cellPad: () => ViewStyle;
  fontSize: () => number;
  fixed: () => boolean | "top" | "bottom" | undefined;
  stickyShadowLeft: () => boolean;
  stickyShadowRight: () => boolean;
  hasHorizontalScroll?: () => boolean;
  reportFixed?: (fixed: boolean | "top" | "bottom" | undefined) => void;
}

export const SummaryContext = context<SummaryContextValue>({
  leaves: () => [],
  bordered: () => false,
  borderColor: () => "#f0f0f0",
  bgColor: () => "#fafafa",
  cellPad: () => ({ paddingVertical: 12, paddingHorizontal: 16 }),
  fontSize: () => 14,
  fixed: () => undefined,
  stickyShadowLeft: () => false,
  stickyShadowRight: () => false,
});

export function TableColumn<RecordType = Record<string, unknown>>(props: ColumnType<RecordType>): JSX.Element {
  const collector = TableColumnContext();
  if (collector) {
    cleanup(collector.register(props as unknown as ColumnType<Record<string, unknown>>));
  }
  return null;
}

export function TableColumnGroup<RecordType = Record<string, unknown>>(
  props: { title?: JSX.Element; children?: JSX.Element } & Partial<ColumnType<RecordType>>,
): JSX.Element {
  const parent = TableColumnContext();
  if (!parent) return null;
  const groupCols = signal<ColumnType<Record<string, unknown>>[]>([]);
  const childCollector: TableColumnCollector = {
    register: (col) => {
      groupCols.update((prev) => [...prev, col]);
      return () => groupCols.update((prev) => prev.filter((item) => item !== col));
    },
  };
  const { children, ...rest } = props;
  const entry = {
    ...(rest as Record<string, unknown>),
    get children() {
      return groupCols();
    },
  } as unknown as ColumnType<Record<string, unknown>>;
  cleanup(parent.register(entry));
  return (
    <TableColumnContext.Provider value={childCollector}>
      <View style={{ display: "none" }}>{children}</View>
    </TableColumnContext.Provider>
  );
}

export function TableSummaryRow(props: {
  style?: StyleProp<ViewStyle>;
  class?: string;
  children?: JSX.Element;
}): JSX.Element {
  const sCtx = SummaryContext();
  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "stretch",
          borderTopWidth: 0,
          borderBottomWidth: 1,
          borderColor: sCtx.borderColor(),
          backgroundColor: sCtx.bgColor(),
          width: "100%",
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
  rowSpan?: number;
  align?: "left" | "center" | "right";
  style?: StyleProp<ViewStyle>;
  class?: string;
  children?: JSX.Element;
}): JSX.Element {
  const { token } = useToken();
  const sCtx = SummaryContext();
  const span = () => Math.max(1, props.colSpan ?? 1);

  const slice = computed(() => sCtx.leaves().slice(props.index, props.index + span()));

  const colStyle = (): ViewStyle => {
    const sl = slice();
    if (sl.length > 0 && sl.every((l) => typeof l.width === "number")) {
      const totalW = sl.reduce((acc, l) => acc + (l.width as number), 0);
      return { width: totalW, flexShrink: 0 };
    }
    if (sl.length > 0 && sl.every((l) => typeof l.width === "string" && l.width.endsWith("%"))) {
      const totalPct = sl.reduce((acc, l) => acc + parseFloat(l.width as string), 0);
      return { width: `${totalPct}%` as `${number}%`, flexShrink: 0 };
    }
    return { flex: span(), minWidth: span() * 80 };
  };

  const fixedStyle = (): ViewStyle => {
    const sl = slice();
    if (sl.length === 0 || !sCtx.hasHorizontalScroll?.()) return {};
    const first = sl[0];
    const last = sl[sl.length - 1];
    const shadowCol = token().isDark ? "rgba(0, 0, 0, 0.45)" : "rgba(5, 5, 5, 0.08)";
    if (first.fixed === "left") {
      return {
        position: "sticky",
        left: first.fixedLeftOffset ?? 0,
        zIndex: 3,
        backgroundColor: sCtx.bgColor(),
        boxShadow:
          last.isLastFixedLeft && sCtx.stickyShadowLeft()
            ? `6px 0 8px -4px ${shadowCol}`
            : undefined,
      };
    }
    if (last.fixed === "right") {
      return {
        position: "sticky",
        right: last.fixedRightOffset ?? 0,
        zIndex: 3,
        backgroundColor: sCtx.bgColor(),
        boxShadow:
          first.isFirstFixedRight && sCtx.stickyShadowRight()
            ? `-6px 0 8px -4px ${shadowCol}`
            : undefined,
      };
    }
    return {};
  };

  return (
    <If when={props.colSpan !== 0 && props.rowSpan !== 0}>
      <View
        class={props.class}
        style={mergeStyles(
          {
            justifyContent: "center",
            alignItems:
              props.align === "center" ? "center" : props.align === "right" ? "flex-end" : "flex-start",
            borderRightWidth: sCtx.bordered() ? 1 : 0,
            borderColor: sCtx.borderColor(),
            backgroundColor: sCtx.bgColor(),
          },
          sCtx.cellPad(),
          colStyle(),
          fixedStyle(),
          props.style,
        )}
      >
        {renderNode(props.children, {
          fontSize: sCtx.fontSize(),
          color: token().colorText,
          fontWeight: "500",
        })}
      </View>
    </If>
  );
}

export interface TableSummaryProps {
  fixed?: boolean | "top" | "bottom";
  children?: JSX.Element;
}

function TableSummaryComponent(props: TableSummaryProps): JSX.Element {
  const parent = SummaryContext();
  parent.reportFixed?.(props.fixed);
  return (
    <SummaryContext.Provider value={{ ...parent, fixed: () => props.fixed }}>
      <View style={{ width: "100%" }}>{props.children}</View>
    </SummaryContext.Provider>
  );
}

export const TableSummary = Object.assign(TableSummaryComponent, {
  Row: TableSummaryRow,
  Cell: TableSummaryCell,
});
