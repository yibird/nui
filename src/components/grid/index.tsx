import { cleanup, computed, context, signal, View } from "nsh";
import type { JSX, ViewStyle } from "nsh";
import { useBreakpoint } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import { RESPONSIVE_ARRAY, resolveResponsiveValue, type Breakpoint, type ScreenMap } from "../_utils/responsive";
import { cx, mergeStyles, parseSize, toNumber } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import type { RowAlign, RowJustify, Gutter, RowColEntry, RowContextValue, RowProps, ColSpanType, ColFlexType, ColSize, ColProps } from "./types";

export type { RowAlign, RowJustify, Gutter, ResponsiveAligns, ResponsiveJustify, RowColEntry, RowContextValue, RowProps, ColSpanType, ColFlexType, ColSize, ColProps } from "./types";

export const RowContext = context<RowContextValue>({
  gutter: () => [0, 0],
  wrap: () => true,
});

function mapAlign(align: RowAlign | undefined): ViewStyle["alignItems"] {
  switch (align) {
    case "top": return "flex-start";
    case "middle": return "center";
    case "bottom": return "flex-end";
    case "stretch": return "stretch";
    default: return "stretch";
  }
}

function mapJustify(justify: RowJustify | undefined): ViewStyle["justifyContent"] {
  switch (justify) {
    case "start": return "flex-start";
    case "end": return "flex-end";
    case "center": return "center";
    case "space-around": return "space-around";
    case "space-between": return "space-between";
    case "space-evenly": return "space-evenly";
    default: return "flex-start";
  }
}

function resolveGutterValue(g: Gutter | undefined, screens: ScreenMap): number {
  if (g === undefined) return 0;
  return resolveResponsiveValue(g, screens, 0) ?? 0;
}

export function Row(props: RowProps): JSX.Element {
  const { token } = useToken();
  const screens = useBreakpoint();

  const gutterPair = computed<[number, number]>(() => {
    const raw = props.gutter;
    const s = screens();
    if (!raw) return [0, 0];
    if (Array.isArray(raw)) {
      return [resolveGutterValue(raw[0], s), resolveGutterValue(raw[1], s)];
    }
    return [resolveGutterValue(raw, s), 0];
  });

  const alignVal = computed<RowAlign | undefined>(() =>
    resolveResponsiveValue(props.align, screens(), "stretch"),
  );

  const justifyVal = computed<RowJustify | undefined>(() =>
    resolveResponsiveValue(props.justify, screens(), "start"),
  );

  const wrapVal = computed<boolean>(() => props.wrap !== false);
  const registeredCols = signal<Array<RowColEntry & { seq: number }>>([]);
  let nextSeq = 0;

  const registerCol = (entry: RowColEntry): (() => void) => {
    const seq = nextSeq++;
    registeredCols.update((prev) => [...prev, { ...entry, seq }]);
    return () => {
      registeredCols.update((prev) => prev.filter((item) => item.id !== entry.id));
    };
  };

  const hasAnyOrder = computed(() => registeredCols().some((c) => c.hasOrder()));
  const sortedCols = computed(() =>
    [...registeredCols()].sort((a, b) => a.getOrder() - b.getOrder() || a.seq - b.seq),
  );

  const ctxValue: RowContextValue = {
    gutter: gutterPair,
    wrap: wrapVal,
    hasAnyOrder,
    registerCol,
  };

  const rowStyle = computed<ViewStyle>(() => {
    const [h, v] = gutterPair();
    return {
      display: "flex",
      flexDirection: "row",
      flexWrap: wrapVal() ? "wrap" : "nowrap",
      alignItems: mapAlign(alignVal()),
      justifyContent: mapJustify(justifyVal()),
      marginLeft: h > 0 ? -h / 2 : undefined,
      marginRight: h > 0 ? -h / 2 : undefined,
      rowGap: v > 0 ? v : undefined,
    };
  });

  return (
    <RowContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class)}
        testID={props.testID}
        style={mergeStyles(rowStyle(), props.style)}
      >
        {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
        <If when={hasAnyOrder()}>
          <Each of={sortedCols()} key={(entry) => entry.id}>
            {(entry) => entry().renderCol()}
          </Each>
        </If>
      </View>
    </RowContext.Provider>
  );
}

function parseFlex(flex: ColFlexType): Partial<ViewStyle> {
  if (typeof flex === "number") {
    return { flexGrow: flex, flexShrink: flex, flexBasis: "auto" };
  }
  if (flex === "none") {
    return { flexGrow: 0, flexShrink: 0, flexBasis: "auto" };
  }
  if (flex === "auto") {
    return { flexGrow: 1, flexShrink: 1, flexBasis: "auto" };
  }
  const trimmed = flex.trim();
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    return { flexGrow: n, flexShrink: n, flexBasis: "auto" };
  }
  if (/^\d+(\.\d+)?(px|em|rem|%)$/.test(trimmed)) {
    return { flexGrow: 0, flexShrink: 0, flexBasis: parseSize(trimmed) };
  }
  return { flex: trimmed };
}

function normalizeColSize(value: ColSpanType | ColSize | undefined): ColSize | null {
  if (value === undefined) return null;
  if (typeof value === "object") return value;
  return { span: value };
}

const ASC_BREAKPOINTS: Breakpoint[] = [...RESPONSIVE_ARRAY].reverse();

export function Col(props: ColProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const isRtl = () => cfg.direction() === "rtl";
  const rowCtx = RowContext();
  const screens = useBreakpoint();

  const resolved = computed<ColSize>(() => {
    const s = screens();
    const out: ColSize = {
      span: props.span,
      offset: props.offset,
      order: props.order,
      push: props.push,
      pull: props.pull,
      flex: props.flex,
    };
    const bpMap: Record<Breakpoint, ColSpanType | ColSize | undefined> = {
      xs: props.xs,
      sm: props.sm,
      md: props.md,
      lg: props.lg,
      xl: props.xl,
      xxl: props.xxl,
    };
    for (const bp of ASC_BREAKPOINTS) {
      const cfg = normalizeColSize(bpMap[bp]);
      if (!cfg) continue;
      const matches = bp === "xs" ? true : Boolean(s[bp]);
      if (!matches) continue;
      if (cfg.span !== undefined) out.span = cfg.span;
      if (cfg.offset !== undefined) out.offset = cfg.offset;
      if (cfg.order !== undefined) out.order = cfg.order;
      if (cfg.push !== undefined) out.push = cfg.push;
      if (cfg.pull !== undefined) out.pull = cfg.pull;
      if (cfg.flex !== undefined) out.flex = cfg.flex;
    }
    return out;
  });

  const colStyle = computed<ViewStyle>(() => {
    const [h] = rowCtx.gutter();
    const r = resolved();
    const base: ViewStyle = {
      boxSizing: "border-box",
      position: "relative",
      maxWidth: "100%",
      minHeight: 1,
      paddingLeft: h > 0 ? h / 2 : undefined,
      paddingRight: h > 0 ? h / 2 : undefined,
    };

    if (r.span !== undefined) {
      const spanNum = toNumber(r.span, 24);
      if (spanNum <= 0) {
        base.display = "none";
      } else {
        const clamped = Math.min(24, spanNum);
        base.width = `${(clamped / 24) * 100}%` as `${number}%`;
        base.flexGrow = 0;
        base.flexShrink = 0;
      }
    } else if (r.flex !== undefined) {
      Object.assign(base, parseFlex(r.flex));
    }

    const rtl = isRtl();
    if (r.offset !== undefined) {
      const offNum = toNumber(r.offset, 0);
      if (offNum > 0) {
        const pct = `${(Math.min(24, offNum) / 24) * 100}%` as `${number}%`;
        if (rtl) base.marginRight = pct;
        else base.marginLeft = pct;
      }
    }

    if (r.push !== undefined) {
      const pushNum = toNumber(r.push, 0);
      if (pushNum > 0) {
        const pct = `${(Math.min(24, pushNum) / 24) * 100}%` as `${number}%`;
        if (rtl) base.right = pct;
        else base.left = pct;
      }
    }

    if (r.pull !== undefined) {
      const pullNum = toNumber(r.pull, 0);
      if (pullNum > 0) {
        const pct = `${(Math.min(24, pullNum) / 24) * 100}%` as `${number}%`;
        if (rtl) base.left = pct;
        else base.right = pct;
      }
    }

    return base;
  });

  const renderColView = () => (
    <View
      class={cx(props.rootClass, props.class)}
      testID={props.testID}
      style={mergeStyles(colStyle(), props.style)}
    >
      {renderNode(props.children, { color: token().colorText, fontSize: token().fontSize })}
    </View>
  );

  if (rowCtx.registerCol) {
    const colId = genUid("grid-col");
    const unregister = rowCtx.registerCol({
      id: colId,
      hasOrder: () => resolved().order !== undefined,
      getOrder: () => toNumber(resolved().order, 0),
      renderCol: renderColView,
    });
    cleanup(unregister);
  }

  return (
    <If when={!rowCtx.hasAnyOrder?.()}>
      {() => renderColView()}
    </If>
  );
}

export const Grid = {
  useBreakpoint,
};

export default { Row, Col, Grid };
