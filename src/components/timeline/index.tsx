import { View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { Icon } from "../icon";
import { useToken } from "../../theme";

export type TimelineColor = "blue" | "red" | "green" | "gray" | (string & {});
export type ItemPlacement = "start" | "end";
export type ItemPosition = "left" | "right" | "start" | "end";
export type TimelineMode = ItemPosition | "alternate";
export type TimelineVariant = "outlined" | "filled";

export type TimelineSemanticName =
  | "root"
  | "item"
  | "itemIcon"
  | "itemRail"
  | "itemContent"
  | "itemTitle"
  | "itemHeader";

export interface TimelineItemType {
  color?: TimelineColor;
  class?: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<Record<TimelineSemanticName, string>>;
  styles?: Partial<Record<TimelineSemanticName, StyleProp<ViewStyle>>>;
  placement?: ItemPlacement;
  position?: ItemPosition;
  loading?: boolean;
  key?: string | number;
  title?: JSX.Element;
  content?: JSX.Element;
  label?: JSX.Element;
  children?: JSX.Element;
  icon?: JSX.Element;
  dot?: JSX.Element;
}

export interface TimelineItemProps extends Omit<TimelineItemType, "className" | "class" | "style" | "classes" | "styles" | "key"> {}

export const TIMELINE_ITEM_MARK = "_NUI_TIMELINE_ITEM";

export interface TimelineProps {
  pending?: JSX.Element;
  pendingDot?: JSX.Element;
  reverse?: boolean;
  mode?: TimelineMode;
  items?: TimelineItemType[];
  dotRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  labelRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  contentRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  orientation?: "horizontal" | "vertical";
  direction?: "horizontal" | "vertical";
  variant?: TimelineVariant;
  titleSpan?: string | number;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TimelineProps, TimelineSemanticName>;
  styles?: SemanticStylesType<TimelineProps, TimelineSemanticName>;
  children?: JSX.Element;
}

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
    return renderNode(custom, { fontSize: 14, color: dotColor });
  }
  if (item.loading) {
    return <Icon name="loading" size={14} color={dotColor} spin />;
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
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, paddingBottom: 16 }}>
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

  const semantic = () => resolveSemantic(props, props.classes, props.styles);
  const orientation = () => props.orientation ?? props.direction ?? "vertical";
  const mode = () => normalizeMode(props.mode);
  const variant = (): TimelineVariant => props.variant ?? "outlined";

  const hasPending = () => props.pending !== undefined && props.pending !== false && props.pending !== null;

  const builtItems = (): Array<TimelineItemType & { _isPending?: boolean }> => {
    const base: Array<TimelineItemType & { _isPending?: boolean }> = [...(props.items ?? [])];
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
    return builtItems().some((it) => (it.title ?? it.label) !== undefined && (it.title ?? it.label) !== null);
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
      <If when={builtItems().length > 0} else={props.children}>
        <Each of={builtItems()} key={(it, idx) => it.key ?? idx}>
          {(item, index) => {
            const isLast = () => index() === builtItems().length - 1;
            const nextIsPending = () => Boolean(builtItems()[index() + 1]?._isPending);
            const dotColor = () => resolveDotColor(item().color, token() as unknown as Record<string, unknown>);
            const railDashed = () => Boolean(item()._isPending || nextIsPending());
            const side = () => itemSide(item(), index());
            const titleFlex = () =>
              typeof props.titleSpan === "number" ? props.titleSpan : mode() === "alternate" ? 1 : 0.45;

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
                          {
                            flex: titleFlex(),
                            paddingRight: 12,
                            paddingTop: 1,
                            alignItems: "flex-end",
                          },
                          semantic().styles.itemTitle,
                          item().styles?.itemTitle,
                        )}
                      >
                        {side() === "end" && mode() === "alternate"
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
                              borderStyle: railDashed() ? "dashed" : "solid",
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
                          {
                            flex: 1,
                            paddingLeft: 12,
                            paddingBottom: isLast() ? 0 : 20,
                            alignItems: "flex-start",
                          },
                          semantic().styles.itemContent,
                          item().styles?.itemContent,
                        )}
                      >
                        {side() === "end" && mode() === "alternate"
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
                            borderStyle: railDashed() ? "dashed" : "solid",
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
