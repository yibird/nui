import { cleanup, computed, context, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useBreakpoint } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import { resolveResponsiveValue, type Breakpoint } from "../_utils/responsive";
import {
  resolveSemantic,
  type SemanticClassNames,
  type SemanticClassNamesType,
  type SemanticStyles,
  type SemanticStylesType,
} from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { type SizeType } from "../config-provider";

export type DescriptionsSemanticName = "root" | "header" | "title" | "extra" | "label" | "content";

export type DescriptionsSpan = number | "filled" | Partial<Record<Breakpoint, number>>;

export interface DescriptionsItemProps {
  key?: string | number;
  label?: JSX.Element;
  content?: JSX.Element;
  span?: DescriptionsSpan;
  class?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  classes?: Partial<Pick<SemanticClassNames<DescriptionsSemanticName>, "label" | "content">>;
  styles?: Partial<Pick<SemanticStyles<DescriptionsSemanticName>, "label" | "content">>;
  children?: JSX.Element;
}

export type DescriptionsItemType = DescriptionsItemProps;

export interface DescriptionsRenderInfo {
  item: DescriptionsItemType & { filled?: boolean; span?: number };
  index: number;
  value: JSX.Element;
}

export interface DescriptionsProps {
  bordered?: boolean;
  size?: SizeType | "default";
  title?: JSX.Element;
  extra?: JSX.Element;
  column?: number | Partial<Record<Breakpoint, number>>;
  layout?: "horizontal" | "vertical";
  colon?: boolean;
  items?: DescriptionsItemType[];
  labelRender?: (info: DescriptionsRenderInfo) => JSX.Element;
  contentRender?: (info: DescriptionsRenderInfo) => JSX.Element;
  labelStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<DescriptionsProps, DescriptionsSemanticName>;
  styles?: SemanticStylesType<DescriptionsProps, DescriptionsSemanticName>;
  id?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

interface RegisteredEntry {
  id: string;
  getProps: () => DescriptionsItemProps;
}

interface DescriptionsContextValue {
  register: (id: string, getProps: () => DescriptionsItemProps) => void;
  unregister: (id: string) => void;
}

const DescriptionsContext = context<DescriptionsContextValue>({
  register: () => {},
  unregister: () => {},
});

const DEFAULT_COLUMN_MAP: Record<Breakpoint, number> = {
  xxl: 3,
  xl: 3,
  lg: 3,
  md: 3,
  sm: 2,
  xs: 1,
};

export function DescriptionsItem(props: DescriptionsItemProps): JSX.Element {
  const ctx = DescriptionsContext();
  const uid = genUid("desc-item");
  ctx.register(uid, () => props);
  cleanup(() => ctx.unregister(uid));
  return null;
}

interface PackedCell {
  item: DescriptionsItemType;
  index: number;
  span: number;
  filled?: boolean;
}

function resolveSpan(
  span: DescriptionsSpan | undefined,
  screens: Record<Breakpoint, boolean>,
  leftCols: number,
): { span: number; filled: boolean } {
  if (span === "filled") return { span: leftCols, filled: true };
  if (typeof span === "number" && Number.isFinite(span)) {
    return { span: Math.max(1, Math.round(span)), filled: false };
  }
  if (typeof span === "object" && span !== null) {
    const val = resolveResponsiveValue<number>(span, screens, 1) ?? 1;
    return { span: Math.max(1, Math.round(val)), filled: false };
  }
  return { span: 1, filled: false };
}

function packRows(
  items: DescriptionsItemType[],
  maxCols: number,
  screens: Record<Breakpoint, boolean>,
): PackedCell[][] {
  const rows: PackedCell[][] = [];
  let currentRow: PackedCell[] = [];
  let left = maxCols;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const resolved = resolveSpan(item.span, screens, left);
    const isLast = i === items.length - 1;
    let span = resolved.span;

    if (span >= left) {
      span = left;
      currentRow.push({ item, index: i, span, filled: resolved.filled });
      rows.push(currentRow);
      currentRow = [];
      left = maxCols;
    } else if (isLast) {
      currentRow.push({ item, index: i, span: left, filled: resolved.filled });
      rows.push(currentRow);
      currentRow = [];
      left = maxCols;
    } else {
      currentRow.push({ item, index: i, span, filled: resolved.filled });
      left -= span;
    }
  }

  if (currentRow.length > 0) {
    rows.push(currentRow);
  }
  return rows;
}

function DescriptionsBase(props: DescriptionsProps): JSX.Element {
  const { token } = useToken();
  const screens = useBreakpoint();

  const registered = signal<RegisteredEntry[]>([]);
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const ctxValue: DescriptionsContextValue = {
    register: (id, getProps) => {
      registered.update((list) =>
        list.some((entry) => entry.id === id) ? list : [...list, { id, getProps }],
      );
    },
    unregister: (id) => {
      registered.update((list) => list.filter((entry) => entry.id !== id));
    },
  };

  const maxCols = computed(() => {
    const col = props.column ?? DEFAULT_COLUMN_MAP;
    const val = resolveResponsiveValue<number>(col, screens(), 3) ?? 3;
    return Math.max(1, Math.round(val));
  });

  const activeItems = computed<DescriptionsItemType[]>(() => {
    if (props.items && props.items.length > 0) return props.items;
    if (props.items && props.items.length === 0) return [];
    return registered().map((entry) => entry.getProps());
  });

  const rows = computed(() => packRows(activeItems(), maxCols(), screens()));
  const layout = () => props.layout ?? "horizontal";
  const isBordered = () => Boolean(props.bordered);
  const showColon = () => props.colon !== false && !isBordered();

  const pad = computed(() => {
    const s = props.size ?? "default";
    if (s === "small") return { v: 8, h: 16 };
    if (s === "middle" || s === "medium") return { v: 12, h: 20 };
    return { v: 16, h: 24 };
  });

  const hasHeader = computed(
    () =>
      (props.title !== undefined && props.title !== null && props.title !== false) ||
      (props.extra !== undefined && props.extra !== null && props.extra !== false),
  );

  const renderLabel = (cell: PackedCell) => {
    const base = props.labelRender
      ? props.labelRender({
          item: { ...cell.item, span: cell.span, filled: cell.filled },
          index: cell.index,
          value: cell.item.label,
        })
      : cell.item.label;
    return base;
  };

  const renderContent = (cell: PackedCell) => {
    const raw = cell.item.content ?? cell.item.children;
    return props.contentRender
      ? props.contentRender({
          item: { ...cell.item, span: cell.span, filled: cell.filled },
          index: cell.index,
          value: raw,
        })
      : raw;
  };

  return (
    <DescriptionsContext.Provider value={ctxValue}>
      {/* Hidden mount point so <Descriptions.Item> children register their props */}
      <If when={!props.items}>{props.children}</If>

      <View
        class={cx(props.rootClass, props.class, sem().classes.root)}
        style={mergeStyles({ width: "100%" }, sem().styles.root, props.style)}
      >
        <If when={hasHeader()}>
          <View
            class={sem().classes.header}
            style={mergeStyles(
              {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: props.size === "small" ? 10 : 16,
                gap: 12,
              },
              sem().styles.header,
            )}
          >
            <View
              class={sem().classes.title}
              style={mergeStyles({ flex: 1, flexShrink: 1 }, sem().styles.title)}
            >
              {() =>
                renderNode(props.title, {
                  fontSize: token().fontSizeLG,
                  fontWeight: "600",
                  color: token().colorTextHeading,
                })
              }
            </View>
            <If when={props.extra !== undefined && props.extra !== null && props.extra !== false}>
              <View
                class={sem().classes.extra}
                style={mergeStyles({ flexShrink: 0 }, sem().styles.extra)}
              >
                {() =>
                  renderNode(props.extra, {
                    fontSize: token().fontSize,
                    color: token().colorText,
                  })
                }
              </View>
            </If>
          </View>
        </If>

        <View
          style={{
            width: "100%",
            borderWidth: isBordered() ? 1 : 0,
            borderColor: token().colorBorderSecondary,
            borderRadius: isBordered() ? token().borderRadiusLG : 0,
            overflow: isBordered() ? "hidden" : "visible",
          }}
        >
          <Each of={rows()}>
            {(row, rowIdx) => (
              <View
                style={{
                  flexDirection: "row",
                  width: "100%",
                  borderTopWidth: isBordered() && rowIdx() > 0 ? 1 : 0,
                  borderTopColor: token().colorBorderSecondary,
                  paddingBottom: isBordered() ? 0 : rowIdx() < rows().length - 1 ? pad().v : 0,
                }}
              >
                <Each of={row()}>
                  {(cell, cellIdx) => {
                    const flexGrow = () => cell().span;
                    const isBorderedHorizontal = () => isBordered() && layout() === "horizontal";
                    const isBorderedVertical = () => isBordered() && layout() === "vertical";

                    return (
                      <If
                        when={isBorderedHorizontal()}
                        else={
                          <If
                            when={isBorderedVertical()}
                            else={
                              // Unbordered layout (horizontal or vertical)
                              <View
                                class={cell().item.class}
                                style={mergeStyles(
                                  {
                                    flex: flexGrow(),
                                    flexDirection: layout() === "vertical" ? "column" : "row",
                                    alignItems: layout() === "vertical" ? "flex-start" : "flex-start",
                                    paddingRight: cellIdx() < row().length - 1 ? 16 : 0,
                                    gap: layout() === "vertical" ? 4 : 0,
                                  },
                                  cell().item.style,
                                )}
                              >
                                <If when={cell().item.label !== undefined && cell().item.label !== null}>
                                  <View
                                    class={cx(
                                      sem().classes.label,
                                      cell().item.classes?.label,
                                    )}
                                    style={mergeStyles(
                                      {
                                        flexDirection: "row",
                                        alignItems: "center",
                                        flexShrink: 0,
                                        marginRight: layout() === "horizontal" ? 8 : 0,
                                      },
                                      props.labelStyle,
                                      sem().styles.label,
                                      cell().item.labelStyle,
                                      cell().item.styles?.label,
                                    )}
                                  >
                                    {() =>
                                      renderNode(renderLabel(cell()), {
                                        fontSize: token().fontSize,
                                        lineHeight: 22,
                                        color: token().colorTextTertiary,
                                      })
                                    }
                                    <If when={showColon()}>
                                      {() =>
                                        renderNode(":", {
                                          fontSize: token().fontSize,
                                          lineHeight: 22,
                                          color: token().colorTextTertiary,
                                        })
                                      }
                                    </If>
                                  </View>
                                </If>
                                <View
                                  class={cx(
                                    sem().classes.content,
                                    cell().item.classes?.content,
                                  )}
                                  style={mergeStyles(
                                    { flex: 1, flexShrink: 1 },
                                    props.contentStyle,
                                    sem().styles.content,
                                    cell().item.contentStyle,
                                    cell().item.styles?.content,
                                  )}
                                >
                                  {() =>
                                    renderNode(renderContent(cell()), {
                                      fontSize: token().fontSize,
                                      lineHeight: 22,
                                      color: token().colorText,
                                    })
                                  }
                                </View>
                              </View>
                            }
                          >
                            <View
                              class={cell().item.class}
                              style={mergeStyles(
                                {
                                  flex: flexGrow(),
                                  flexDirection: "column",
                                  borderLeftWidth: cellIdx() > 0 ? 1 : 0,
                                  borderLeftColor: token().colorBorderSecondary,
                                },
                                cell().item.style,
                              )}
                            >
                              <View
                                class={cx(
                                  sem().classes.label,
                                  cell().item.classes?.label,
                                )}
                                style={mergeStyles(
                                  {
                                    paddingVertical: pad().v,
                                    paddingHorizontal: pad().h,
                                    backgroundColor: token().colorFillAlter,
                                    borderBottomWidth: 1,
                                    borderBottomColor: token().colorBorderSecondary,
                                  },
                                  props.labelStyle,
                                  sem().styles.label,
                                  cell().item.labelStyle,
                                  cell().item.styles?.label,
                                )}
                              >
                                {() =>
                                  renderNode(renderLabel(cell()), {
                                    fontSize: token().fontSize,
                                    color: token().colorTextSecondary,
                                  })
                                }
                              </View>
                              <View
                                class={cx(
                                  sem().classes.content,
                                  cell().item.classes?.content,
                                )}
                                style={mergeStyles(
                                  {
                                    flex: 1,
                                    paddingVertical: pad().v,
                                    paddingHorizontal: pad().h,
                                    backgroundColor: token().colorBgContainer,
                                  },
                                  props.contentStyle,
                                  sem().styles.content,
                                  cell().item.contentStyle,
                                  cell().item.styles?.content,
                                )}
                              >
                                {() =>
                                  renderNode(renderContent(cell()), {
                                    fontSize: token().fontSize,
                                    color: token().colorText,
                                  })
                                }
                              </View>
                            </View>
                          </If>
                        }
                      >
                        <View
                          class={cell().item.class}
                          style={mergeStyles(
                            {
                              flex: flexGrow(),
                              flexDirection: "row",
                              borderLeftWidth: cellIdx() > 0 ? 1 : 0,
                              borderLeftColor: token().colorBorderSecondary,
                            },
                            cell().item.style,
                          )}
                        >
                          <View
                            class={cx(
                              sem().classes.label,
                              cell().item.classes?.label,
                            )}
                            style={mergeStyles(
                              {
                                width: 120,
                                flexShrink: 0,
                                paddingVertical: pad().v,
                                paddingHorizontal: pad().h,
                                backgroundColor: token().colorFillAlter,
                                borderRightWidth: 1,
                                borderRightColor: token().colorBorderSecondary,
                                justifyContent: "center",
                              },
                              props.labelStyle,
                              sem().styles.label,
                              cell().item.labelStyle,
                              cell().item.styles?.label,
                            )}
                          >
                            {() =>
                              renderNode(renderLabel(cell()), {
                                fontSize: token().fontSize,
                                color: token().colorTextSecondary,
                              })
                            }
                          </View>
                          <View
                            class={cx(
                              sem().classes.content,
                              cell().item.classes?.content,
                            )}
                            style={mergeStyles(
                              {
                                flex: 1,
                                paddingVertical: pad().v,
                                paddingHorizontal: pad().h,
                                backgroundColor: token().colorBgContainer,
                                justifyContent: "center",
                              },
                              props.contentStyle,
                              sem().styles.content,
                              cell().item.contentStyle,
                              cell().item.styles?.content,
                            )}
                          >
                            {() =>
                              renderNode(renderContent(cell()), {
                                fontSize: token().fontSize,
                                color: token().colorText,
                              })
                            }
                          </View>
                        </View>
                      </If>
                    );
                  }}
                </Each>
              </View>
            )}
          </Each>
        </View>
      </View>
    </DescriptionsContext.Provider>
  );
}

export const Descriptions = Object.assign(DescriptionsBase, {
  Item: DescriptionsItem,
});

export default Descriptions;
