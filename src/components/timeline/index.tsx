import { cleanup, computed, context, signal, View } from "nsh";
import type { JSX, TextStyle, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles, parseSize } from "../_utils/style";
import { Loading, renderTintedNode } from "../_icons";
import { useToken } from "../../theme";
import type { ItemPlacement, ItemPosition, TimelineMode, TimelineVariant, TimelineItemType, TimelineItemProps, TimelineProps } from "./types";

export type { TimelineColor, ItemPlacement, ItemPosition, TimelineMode, TimelineVariant, TimelineSemanticName, TimelineItemType, TimelineItemProps, TimelineProps } from "./types";

export const TIMELINE_ITEM_MARK = "_NUI_TIMELINE_ITEM";

interface TimelineCollectionCtx {
  registerItem: (item: TimelineItemType) => () => void;
}

const TimelineCollectionContext = context<TimelineCollectionCtx | null>(null);

function resolveDotColor(color: string | undefined, token: Record<string, unknown>): string {
  if (!color || color === "blue" || color === "processing") return String(token.colorPrimary ?? "#1677ff");
  if (color === "green" || color === "success") return String(token.colorSuccess ?? "#52c41a");
  if (color === "red" || color === "error") return String(token.colorError ?? "#ff4d4f");
  if (color === "gray" || color === "grey") return String(token.colorTextDisabled ?? "rgba(0,0,0,0.25)");
  if (color === "orange" || color === "warning") return String(token.colorWarning ?? "#faad14");
  return color;
}

function normalizePlacement(raw: ItemPlacement | ItemPosition | undefined): ItemPlacement | undefined {
  if (!raw) return undefined;
  if (raw === "end" || raw === "right") return "end";
  return "start";
}

function normalizeMode(raw: TimelineMode | undefined): "start" | "alternate" | "end" {
  if (raw === "alternate") return "alternate";
  if (raw === "end" || raw === "right") return "end";
  return "start";
}

function renderDotNode(
  item: TimelineItemType,
  index: number,
  dotColor: string,
  variant: TimelineVariant,
  bgContainer: string,
  dotRender?: TimelineProps["dotRender"],
): JSX.Element {
  if (dotRender) {
    return renderNode(dotRender({ item, index }));
  }
  const custom = item.icon ?? item.dot;
  if (custom !== undefined && custom !== null && custom !== false) {
    return renderTintedNode(custom, () => dotColor, { fontSize: 14, color: dotColor });
  }
  if (item.loading) {
    return <Loading size={14} color={dotColor} spin />;
  }
  return (
    <View
      style={{
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: variant === "filled" ? dotColor : bgContainer,
        borderWidth: variant === "filled" ? 0 : 2,
        borderColor: dotColor,
      }}
    />
  );
}

export function TimelineItem(props: TimelineItemProps): JSX.Element {
  const ctx = TimelineCollectionContext();
  if (ctx) {
    const unregister = ctx.registerItem(props);
    cleanup(unregister);
    return <View style={{ display: "none" }} />;
  }

  const { token } = useToken();
  const dotColor = () => resolveDotColor(props.color, token() as unknown as Record<string, unknown>);
  const titleNode = () => props.title ?? props.label;
  const contentNode = () => props.content ?? props.children;
  const textStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: token().colorText,
  });
  const titleTextStyle = (): TextStyle => ({
    fontSize: token().fontSizeSM,
    lineHeight: Math.round(token().fontSizeSM * token().lineHeightSM),
    color: token().colorTextSecondary,
  });

  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, paddingBottom: 20 }}>
      <View style={{ width: 16, alignItems: "center", paddingTop: 4 }}>
        {renderDotNode(props, 0, dotColor(), "outlined", token().colorBgContainer)}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <If when={titleNode() !== undefined}>
          <View>{renderNode(titleNode(), titleTextStyle())}</View>
        </If>
        <View>{renderNode(contentNode(), textStyle())}</View>
      </View>
    </View>
  );
}

function TimelineComponent(props: TimelineProps): JSX.Element {
  const { token } = useToken();
  const childItems = signal<TimelineItemType[]>([]);

  const registerItem = (item: TimelineItemType) => {
    childItems.update((prev) => [...prev, item]);
    return () => {
      childItems.update((prev) => prev.filter((it) => it !== item));
    };
  };

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const orientation = () => props.orientation ?? props.direction ?? "vertical";
  const mode = () => normalizeMode(props.mode);
  const variant = (): TimelineVariant => props.variant ?? "outlined";

  const hasPending = () => props.pending !== undefined && props.pending !== false && props.pending !== null;

  const builtItems = (): Array<TimelineItemType & { _isPending?: boolean }> => {
    const source = props.items !== undefined ? props.items : childItems();
    const base: Array<TimelineItemType & { _isPending?: boolean }> = [...source];
    if (hasPending()) {
      base.push({
        key: "__nui_timeline_pending__",
        loading: true,
        content: props.pending === true ? undefined : props.pending,
        icon: props.pendingDot,
        _isPending: true,
      });
    }
    if (props.reverse) {
      base.reverse();
    }
    return base;
  };

  const hasSplitTitles = () => {
    const m = mode();
    if (m === "alternate") return true;
    return builtItems().some(
      (it) =>
        ((it.title ?? it.label) !== undefined && (it.title ?? it.label) !== null) ||
        normalizePlacement(it.placement ?? it.position) !== undefined,
    );
  };

  const contentTextStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: token().colorText,
  });

  const titleTextStyle = (): TextStyle => ({
    fontSize: token().fontSize,
    lineHeight: Math.round(token().fontSize * token().lineHeight),
    color: token().colorTextSecondary,
  });

  const renderLabel = (item: TimelineItemType, index: number, align: "flex-start" | "flex-end" | "center") => {
    if (props.labelRender) {
      return (
        <View style={{ alignItems: align }}>
          {renderNode(props.labelRender({ item, index }), titleTextStyle())}
        </View>
      );
    }
    const label = item.title ?? item.label;
    if (label === undefined || label === null || label === false) return null;
    return <View style={{ alignItems: align }}>{renderNode(label, titleTextStyle())}</View>;
  };

  const renderContent = (item: TimelineItemType, index: number, align: "flex-start" | "flex-end" | "center") => {
    if (props.contentRender) {
      return (
        <View style={{ alignItems: align }}>
          {renderNode(props.contentRender({ item, index }), contentTextStyle())}
        </View>
      );
    }
    const body = item.content ?? item.children;
    if (body === undefined || body === null || body === false) return null;
    return <View style={{ alignItems: align }}>{renderNode(body, contentTextStyle())}</View>;
  };

  const itemSide = (item: TimelineItemType, index: number): ItemPlacement => {
    const explicit = normalizePlacement(item.placement ?? item.position);
    if (explicit) return explicit;
    const m = mode();
    if (m === "end") return "end";
    if (m === "alternate") return index % 2 === 0 ? "start" : "end";
    return "start";
  };

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles(
        {
          flexDirection: orientation() === "horizontal" ? "row" : "column",
          width: "100%",
        },
        semantic().styles.root,
        props.style,
      )}
    >
      <If when={props.items === undefined && props.children !== undefined}>
        <TimelineCollectionContext.Provider value={{ registerItem }}>
          <View style={{ display: "none" }}>{props.children}</View>
        </TimelineCollectionContext.Provider>
      </If>
      <If when={builtItems().length > 0}>
        <Each of={builtItems()} key={(it, idx) => it.key ?? idx}>
          {(item, index) => {
            const isLast = () => index() === builtItems().length - 1;
            const nextIsPending = () => Boolean(builtItems()[index() + 1]?._isPending);
            const dotColor = () => resolveDotColor(item().color, token() as unknown as Record<string, unknown>);
            const railDashed = () => Boolean(item()._isPending || nextIsPending());
            const side = () => itemSide(item(), index());
            const titleColumnStyle = (): ViewStyle => {
              const span = props.titleSpan;
              if (typeof span === "string") {
                return { width: parseSize(span), flexShrink: 0 };
              }
              if (typeof span === "number") {
                return span > 2 ? { width: span, flexShrink: 0 } : { flex: span };
              }
              return { flex: mode() === "alternate" ? 1 : 0.45 };
            };

            return (
              <If
                when={orientation() === "horizontal"}
                else={
                  /* Vertical timeline row */
                  <View
                    class={cx(semantic().classes.item, item().classes?.item, item().class ?? item().className)}
                    style={mergeStyles(
                      {
                        flexDirection: "row",
                        alignItems: "stretch",
                        minHeight: isLast() ? 24 : 44,
                      },
                      semantic().styles.item,
                      item().styles?.item,
                      item().style,
                    )}
                  >
                    <If when={hasSplitTitles()}>
                      <View
                        class={cx(semantic().classes.itemTitle, item().classes?.itemTitle)}
                        style={mergeStyles(
                          mode() === "end" ? { flex: 1 } : titleColumnStyle(),
                          {
                            paddingRight: 12,
                            paddingTop: 1,
                            paddingBottom: side() === "end" && !isLast() ? 20 : 0,
                            alignItems: "flex-end",
                          },
                          semantic().styles.itemTitle,
                          item().styles?.itemTitle,
                        )}
                      >
                        {side() === "end"
                          ? renderContent(item(), index(), "flex-end")
                          : renderLabel(item(), index(), "flex-end")}
                      </View>
                    </If>

                    <If when={!hasSplitTitles() && mode() === "end"}>
                      <View
                        class={cx(semantic().classes.itemContent, item().classes?.itemContent)}
                        style={mergeStyles(
                          {
                            flex: 1,
                            paddingRight: 12,
                            paddingBottom: isLast() ? 0 : 20,
                            alignItems: "flex-end",
                          },
                          semantic().styles.itemContent,
                          item().styles?.itemContent,
                        )}
                      >
                        {renderContent(item(), index(), "flex-end")}
                      </View>
                    </If>

                    {/* Center dot + rail column */}
                    <View
                      style={{
                        width: 20,
                        alignItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <View
                        class={cx(semantic().classes.itemIcon, item().classes?.itemIcon)}
                        style={mergeStyles(
                          {
                            minHeight: 20,
                            alignItems: "center",
                            justifyContent: "center",
                          },
                          semantic().styles.itemIcon,
                          item().styles?.itemIcon,
                        )}
                      >
                        {renderDotNode(
                          item(),
                          index(),
                          dotColor(),
                          variant(),
                          token().colorBgContainer,
                          props.dotRender,
                        )}
                      </View>
                      <If when={!isLast()}>
                        <View
                          class={cx(semantic().classes.itemRail, item().classes?.itemRail)}
                          style={mergeStyles(
                            {
                              flex: 1,
                              width: 0,
                              marginVertical: 2,
                              borderLeftWidth: 2,
                              borderColor: token().colorSplit,
                              borderStyle: railDashed() ? "dotted" : "solid",
                            },
                            semantic().styles.itemRail,
                            item().styles?.itemRail,
                          )}
                        />
                      </If>
                    </View>

                    <If when={hasSplitTitles() || mode() !== "end"}>
                      <View
                        class={cx(semantic().classes.itemContent, item().classes?.itemContent)}
                        style={mergeStyles(
                          hasSplitTitles() && mode() === "end" ? titleColumnStyle() : { flex: 1 },
                          {
                            paddingLeft: 12,
                            paddingBottom: isLast() ? 0 : 20,
                            alignItems: "flex-start",
                          },
                          semantic().styles.itemContent,
                          item().styles?.itemContent,
                        )}
                      >
                        {side() === "end"
                          ? renderLabel(item(), index(), "flex-start")
                          : renderContent(item(), index(), "flex-start")}
                      </View>
                    </If>
                  </View>
                }
              >
                {/* Horizontal timeline item */}
                <View
                  class={cx(semantic().classes.item, item().classes?.item, item().class ?? item().className)}
                  style={mergeStyles(
                    {
                      flex: 1,
                      minWidth: 100,
                      flexDirection: "column",
                      alignItems: "flex-start",
                    },
                    semantic().styles.item,
                    item().styles?.item,
                    item().style,
                  )}
                >
                  <View
                    class={cx(semantic().classes.itemHeader, item().classes?.itemHeader)}
                    style={mergeStyles(
                      {
                        flexDirection: "row",
                        alignItems: "center",
                        width: "100%",
                        marginBottom: 8,
                      },
                      semantic().styles.itemHeader,
                      item().styles?.itemHeader,
                    )}
                  >
                    <View
                      class={cx(semantic().classes.itemIcon, item().classes?.itemIcon)}
                      style={mergeStyles(
                        {
                          minWidth: 18,
                          minHeight: 18,
                          alignItems: "center",
                          justifyContent: "center",
                        },
                        semantic().styles.itemIcon,
                        item().styles?.itemIcon,
                      )}
                    >
                      {renderDotNode(
                        item(),
                        index(),
                        dotColor(),
                        variant(),
                        token().colorBgContainer,
                        props.dotRender,
                      )}
                    </View>
                    <If when={!isLast()}>
                      <View
                        class={cx(semantic().classes.itemRail, item().classes?.itemRail)}
                        style={mergeStyles(
                          {
                            flex: 1,
                            height: 0,
                            marginHorizontal: 6,
                            borderTopWidth: 2,
                            borderColor: token().colorSplit,
                            borderStyle: railDashed() ? "dotted" : "solid",
                          },
                          semantic().styles.itemRail,
                          item().styles?.itemRail,
                        )}
                      />
                    </If>
                  </View>
                  <View style={{ paddingRight: 12, gap: 2 }}>
                    {renderLabel(item(), index(), "flex-start")}
                    {renderContent(item(), index(), "flex-start")}
                  </View>
                </View>
              </If>
            );
          }}
        </Each>
      </If>
    </View>
  );
}

export const Timeline = Object.assign(TimelineComponent, {
  Item: TimelineItem,
});

export default Timeline;
