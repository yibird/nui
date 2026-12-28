import { Animated, cleanup, computed, createAnimatedValue, effect, Scroll, signal, View } from "nsh";
import type { JSX, TextStyle, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { EASE_IN_OUT } from "../_constant/motion";
import { isFunc, isNumber, isPlainObject } from "../_utils/is";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig } from "../config-provider";
import { Close, IconColorContext, Plus } from "../_icons";
import { useToken } from "../../theme";
import type { TabsType, Tab, TabItem, TabPaneProps, TabsProps } from "./types";

export type { TabsType, TabPosition, TabPlacement, TabsSemanticName, Tab, TabItem, TabPaneProps, TabsProps, TabsRef } from "./types";

export function TabPane(props: TabPaneProps): JSX.Element {
  return <View class={props.class} style={props.style}>{props.children}</View>;
}

interface TabRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function TabsComponent<Item extends Tab = TabItem>(props: TabsProps<Item>): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();

  const items = () => props.items ?? [];
  const firstKey = () => items()[0]?.key ?? "";

  const [activeKey, setActiveKey] = useMergedState<string>(firstKey, {
    value: () => props.activeKey,
    defaultValue: () => props.defaultActiveKey,
    onChange: (next) => props.onChange?.(next),
  });

  const layouts = signal<Record<string, TabRect>>({});
  const hoveredKey = signal<string | null>(null);
  const inkOffset = createAnimatedValue(0);
  const inkSize = signal(0);
  let hasAnimatedOnce = false;
  let lastInkOffset: number | undefined;
  let activeInkAnim: { stop: () => void } | null = null;

  cleanup(() => {
    activeInkAnim?.stop();
    activeInkAnim = null;
  });

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const size = () => normalizeSize(props.size ?? cfg.componentSize());
  const tabType = (): TabsType => props.type ?? "line";

  const placement = (): "top" | "bottom" | "left" | "right" => {
    const raw = props.tabPlacement ?? props.tabPosition ?? "top";
    if (raw === "start" || raw === "left") return "left";
    if (raw === "end" || raw === "right") return "right";
    if (raw === "bottom") return "bottom";
    return "top";
  };

  const isVertical = () => placement() === "left" || placement() === "right";
  const isCard = () => tabType() === "card" || tabType() === "editable-card";
  const isEditable = () => tabType() === "editable-card";
  const destroyHidden = () => Boolean(props.destroyOnHidden ?? props.destroyInactiveTabPane);

  const tabPadding = () => {
    const t = token();
    const s = size();
    if (s === "small") {
      return isCard()
        ? { paddingVertical: 4, paddingHorizontal: 8 }
        : { paddingVertical: t.isCompact ? 4 : 8, paddingHorizontal: 0 };
    }
    if (s === "large") {
      return isCard()
        ? { paddingVertical: 11, paddingHorizontal: 16 }
        : { paddingVertical: t.isCompact ? 8 : 16, paddingHorizontal: 0 };
    }
    return isCard()
      ? { paddingVertical: t.isCompact ? 6.5 : 8, paddingHorizontal: t.isCompact ? 8 : 16 }
      : { paddingVertical: t.isCompact ? 8 : 12, paddingHorizontal: 0 };
  };

  const tabFontSize = () => (size() === "large" ? token().fontSizeLG : token().fontSize);

  const gutter = () => props.tabBarGutter ?? (isCard() ? 2 : isVertical() ? 16 : 32);

  const extraLeft = () => {
    const extra = props.tabBarExtraContent;
    if (isPlainObject(extra) && ("left" in extra || "right" in extra)) {
      return (extra as { left?: JSX.Element; right?: JSX.Element }).left;
    }
    return undefined;
  };

  const extraRight = () => {
    const extra = props.tabBarExtraContent;
    if (isPlainObject(extra) && ("left" in extra || "right" in extra)) {
      return (extra as { left?: JSX.Element; right?: JSX.Element }).right;
    }
    return extra as JSX.Element | undefined;
  };

  // Drive sliding ink bar animation whenever activeKey or measured layout changes
  effect(() => {
    if (isCard()) return;
    const key = activeKey() || firstKey();
    const rect = layouts()[key];
    if (!rect) return;
    const originLen = isVertical() ? rect.height : rect.width;
    const indCfg = props.indicator;
    const len =
      isFunc(indCfg?.size)
        ? indCfg.size(originLen)
        : isNumber(indCfg?.size)
          ? indCfg.size
          : originLen;
    const startBase = isVertical() ? rect.y : rect.x;
    const alignOffset =
      indCfg?.align === "start" ? 0 : indCfg?.align === "end" ? originLen - len : (originLen - len) / 2;
    const targetOffset = startBase + alignOffset;

    inkSize.set(Math.max(0, len));
    if (!hasAnimatedOnce || token().motion === false) {
      inkOffset.set(targetOffset);
      lastInkOffset = targetOffset;
      hasAnimatedOnce = true;
    } else if (lastInkOffset === undefined || Math.abs(lastInkOffset - targetOffset) > 0.5) {
      lastInkOffset = targetOffset;
      activeInkAnim?.stop();
      const anim = Animated.timing(inkOffset, {
        toValue: targetOffset,
        duration: 300,
        easing: EASE_IN_OUT,
      });
      activeInkAnim = anim;
      anim.start();
    }
  });

  const handleTabPress = (tab: Item) => {
    if (tab.disabled) return;
    props.onTabClick?.(tab.key);
    setActiveKey(tab.key);
  };

  const renderTabBar = () => {
    const barBorderStyle = (): ViewStyle =>
      isVertical()
        ? placement() === "left"
          ? { borderRightWidth: 1, borderColor: token().colorBorderSecondary }
          : { borderLeftWidth: 1, borderColor: token().colorBorderSecondary }
        : placement() === "top"
          ? { borderBottomWidth: 1, borderColor: token().colorBorderSecondary }
          : { borderTopWidth: 1, borderColor: token().colorBorderSecondary };

    const inkStyle = (): ViewStyle => {
      if (isVertical()) {
        return {
          position: "absolute",
          top: 0,
          [placement() === "left" ? "right" : "left"]: 0,
          width: 2,
          height: inkSize(),
          backgroundColor: token().colorPrimary,
          borderRadius: 0,
          transform: [{ translateY: inkOffset }],
          transitionProperty: "background-color",
          transitionDuration: 300,
          transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
        };
      }
      return {
        position: "absolute",
        left: 0,
        [placement() === "top" ? "bottom" : "top"]: 0,
        height: 2,
        width: inkSize(),
        backgroundColor: token().colorPrimary,
        borderRadius: 0,
        transform: [{ translateX: inkOffset }],
        transitionProperty: "background-color",
        transitionDuration: 300,
        transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
      };
    };

    const tabNodes = (
      <View
        style={{
          position: "relative",
          flexDirection: isVertical() ? "column" : "row",
          alignItems: isVertical() ? "stretch" : isCard() ? "flex-end" : "center",
          justifyContent: props.centered && !isVertical() ? "center" : "flex-start",
          gap: gutter(),
          minWidth: !isVertical() && props.centered ? "100%" : undefined,
        }}
      >
        <Each of={items()} key={(it) => it.key}>
          {(tab) => {
            const isActive = () => (activeKey() || firstKey()) === tab().key;
            const isDis = () => Boolean(tab().disabled);
            const isHovered = () => hoveredKey() === tab().key;
            const fgColor = () => {
              if (isDis()) return token().colorTextDisabled;
              if (isActive()) return token().colorPrimary;
              if (isHovered()) return token().colorPrimaryHover;
              return token().colorText;
            };
            const labelStyle = (): TextStyle => ({
              fontSize: tabFontSize(),
              lineHeight: size() === "large" ? 24 : 22,
              fontWeight: "400",
              color: fgColor(),
              transitionProperty: "color",
              transitionDuration: 200,
            });

            const cardStyle: () => ViewStyle = () => {
              if (!isCard()) return {};
              const activeBg = token().colorBgContainer;
              const inactiveBg = token().colorFillAlter;
              const r = size() === "small" ? token().borderRadius : token().borderRadiusLG;
              const cardH =
                size() === "small"
                  ? token().controlHeightSM + (token().isCompact ? 7 : 8)
                  : size() === "large"
                    ? token().controlHeightLG + 8
                    : token().controlHeight + (token().isCompact ? 7 : 8);
              return {
                minHeight: cardH,
                backgroundColor: isActive() ? activeBg : inactiveBg,
                borderWidth: 1,
                borderColor: token().colorBorderSecondary,
                borderBottomWidth: placement() === "top" && isActive() ? 0 : 1,
                borderTopWidth: placement() === "bottom" && isActive() ? 0 : 1,
                marginBottom: placement() === "top" && isActive() ? -1 : 0,
                marginTop: placement() === "bottom" && isActive() ? -1 : 0,
                borderBottomColor:
                  placement() === "top" && isActive() ? activeBg : token().colorBorderSecondary,
                borderTopColor:
                  placement() === "bottom" && isActive() ? activeBg : token().colorBorderSecondary,
                borderTopLeftRadius: placement() !== "bottom" ? r : 0,
                borderTopRightRadius: placement() !== "bottom" ? r : 0,
                borderBottomLeftRadius: placement() === "bottom" ? r : 0,
                borderBottomRightRadius: placement() === "bottom" ? r : 0,
                transitionProperty: "all",
                transitionDuration: 200,
              };
            };

            let removePressHandled = false;
            return (
              <View
                role="tab"
                disabled={isDis()}
                accessibilityState={{ selected: isActive(), disabled: isDis() }}
                class={cx(semantic().classes.item, tab().class)}
                onLayout={(e) => {
                  const { x, y } = e.bounds.origin;
                  const { width, height } = e.bounds.size;
                  layouts.update((prev) => {
                    const old = prev[tab().key];
                    if (old && old.x === x && old.y === y && old.width === width && old.height === height) {
                      return prev;
                    }
                    return { ...prev, [tab().key]: { x, y, width, height } };
                  });
                }}
                onPress={
                  isDis()
                    ? undefined
                    : () => {
                        if (removePressHandled) {
                          removePressHandled = false;
                          return;
                        }
                        handleTabPress(tab());
                      }
                }
                onMouseEnter={() => {
                  if (!isDis()) hoveredKey.set(tab().key);
                }}
                onMouseLeave={() => {
                  if (hoveredKey() === tab().key) hoveredKey.set(null);
                }}
                style={mergeStyles(
                  {
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    cursor: isDis() ? undefined : "pointer",
                  },
                  tabPadding(),
                  isVertical() ? { paddingHorizontal: 24, paddingVertical: 8 } : undefined,
                  cardStyle(),
                  semantic().styles.item,
                  tab().style,
                )}
              >
                <IconColorContext.Provider value={() => fgColor()}>
                  <If when={tab().icon !== undefined && tab().icon !== null && tab().icon !== false}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      {renderNode(tab().icon, { fontSize: tabFontSize(), color: fgColor() })}
                    </View>
                  </If>
                  {renderNode(tab().label, labelStyle())}
                </IconColorContext.Provider>
                <If when={isEditable() && tab().closable !== false}>
                  <View
                    role="button"
                    disabled={isDis()}
                    class={semantic().classes.remove}
                    accessibilityLabel={cfg.locale().global.close}
                    onPress={
                      isDis()
                        ? undefined
                        : () => {
                            removePressHandled = true;
                            queueMicrotask(() => {
                              removePressHandled = false;
                            });
                            props.onEdit?.(tab().key, "remove");
                          }
                    }
                    style={mergeStyles(
                      {
                        marginLeft: 8,
                        marginRight: -4,
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: isDis() ? "not-allowed" : "pointer",
                      },
                      semantic().styles.remove,
                    )}
                  >
                    <If
                      when={tab().closeIcon !== undefined || props.removeIcon !== undefined}
                      else={<Close size={12} color={token().colorIcon} />}
                    >
                      {renderNode(tab().closeIcon ?? props.removeIcon)}
                    </If>
                  </View>
                </If>
              </View>
            );
          }}
        </Each>

        <If when={isEditable() && !props.hideAdd}>
          <View
            role="button"
            onPress={() => props.onEdit?.("add", "add")}
            hoverStyle={{ backgroundColor: token().colorFillTertiary }}
            style={{
              alignSelf: "stretch",
              minWidth:
                size() === "small"
                  ? token().controlHeightSM + 8
                  : size() === "large"
                    ? token().controlHeightLG + 8
                    : token().controlHeight + 8,
              minHeight:
                size() === "small"
                  ? token().controlHeightSM + 8
                  : size() === "large"
                    ? token().controlHeightLG + 8
                    : token().controlHeight + 8,
              paddingHorizontal: 8,
              alignItems: "center",
              justifyContent: "center",
              borderTopLeftRadius: placement() !== "bottom" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderTopRightRadius: placement() !== "bottom" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderBottomLeftRadius: placement() === "bottom" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderBottomRightRadius: placement() === "bottom" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderWidth: 1,
              borderColor: token().colorBorderSecondary,
              backgroundColor: token().colorBgContainer,
              cursor: "pointer",
            }}
          >
            <If when={props.addIcon !== undefined} else={<Plus size={13} color={token().colorText} />}>
              {renderNode(props.addIcon)}
            </If>
          </View>
        </If>

        <If when={!isCard() && inkSize() > 0}>
          <View class={semantic().classes.indicator} style={mergeStyles(inkStyle(), semantic().styles.indicator)} />
        </If>
      </View>
    );

    return (
      <View
        role="tablist"
        class={semantic().classes.header}
        style={mergeStyles(
          {
            flexDirection: isVertical() ? "column" : "row",
            alignItems: isVertical() ? "stretch" : "center",
            justifyContent: "space-between",
            marginBottom: placement() === "top" ? 16 : 0,
            marginTop: placement() === "bottom" ? 16 : 0,
            marginRight: placement() === "left" ? 16 : 0,
            marginLeft: placement() === "right" ? 16 : 0,
          },
          barBorderStyle(),
          semantic().styles.header,
        )}
      >
        <If when={extraLeft() !== undefined}>
          <View style={{ marginRight: 12, flexShrink: 0 }}>{renderNode(extraLeft())}</View>
        </If>

        <If
          when={isVertical()}
          else={
            <Scroll
              horizontal
              scrollbar={false}
              style={{ flex: 1 }}
              contentStyle={{ flexGrow: props.centered ? 1 : 0 }}
            >
              {tabNodes}
            </Scroll>
          }
        >
          {tabNodes}
        </If>

        <If when={extraRight() !== undefined}>
          <View style={{ marginLeft: 12, flexShrink: 0 }}>{renderNode(extraRight())}</View>
        </If>
      </View>
    );
  };

  const renderBody = () => (
    <View
      class={semantic().classes.body}
      style={mergeStyles(
        {
          flex: 1,
          paddingLeft: placement() === "left" ? 24 : 0,
          paddingRight: placement() === "right" ? 24 : 0,
          borderLeftWidth: placement() === "left" ? 1 : 0,
          borderRightWidth: placement() === "right" ? 1 : 0,
          borderColor: token().colorBorderSecondary,
          marginLeft: placement() === "left" ? -1 : 0,
          marginRight: placement() === "right" ? -1 : 0,
        },
        semantic().styles.body,
      )}
    >
      <If when={items().length > 0} else={props.children}>
        <Each of={items()} key={(it) => it.key}>
          {(tab) => {
            const isActive = () => (activeKey() || firstKey()) === tab().key;
            const shouldDestroy = () => Boolean(tab().destroyOnHidden ?? destroyHidden());
            const node = () => tab().content ?? tab().children;
            return (
              <If when={!shouldDestroy() || isActive() || Boolean(tab().forceRender)}>
                <View
                  role="tabpanel"
                  class={semantic().classes.content}
                  style={mergeStyles(
                    {
                      display: isActive() ? "flex" : "none",
                      flexDirection: "column",
                      flex: 1,
                    },
                    semantic().styles.content,
                  )}
                >
                  {renderNode(node(), { fontSize: token().fontSize, color: token().colorText })}
                </View>
              </If>
            );
          }}
        </Each>
      </If>
    </View>
  );

  const rootDir = (): ViewStyle["flexDirection"] => {
    const p = placement();
    if (p === "left") return "row";
    if (p === "right") return "row-reverse";
    if (p === "bottom") return "column-reverse";
    return "column";
  };

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles({ flexDirection: rootDir(), width: "100%" }, semantic().styles.root, props.style)}
    >
      {renderTabBar()}
      {renderBody()}
    </View>
  );
}

export const Tabs = Object.assign(TabsComponent, {
  TabPane,
});

export default Tabs;
