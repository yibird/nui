import { Animated, cleanup, computed, context, createAnimatedValue, effect, Scroll, signal, View } from "nsh";
import type { JSX, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { EASE_IN_OUT } from "../_constant/motion";
import { isFunc, isNumber, isPlainObject } from "../_utils/is";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig } from "../config-provider";
import { Close, Plus, renderTintedNode } from "../_icons";
import { useToken } from "../../theme";
import type { TabsType, Tab, TabItem, TabPaneProps, TabsProps } from "./types";

export type { TabsType, TabPosition, TabPlacement, TabsSemanticName, Tab, TabItem, TabPaneProps, TabsProps, TabsRef } from "./types";

interface TabsCollectionCtx {
  registerPane: (pane: Tab) => () => void;
}

const TabsCollectionContext = context<TabsCollectionCtx | null>(null);

export function TabPane(props: TabPaneProps): JSX.Element {
  const ctx = TabsCollectionContext();
  if (ctx) {
    const key = props.tabKey ?? genUid("tab-pane");
    const unregister = ctx.registerPane({
      key,
      label: props.tab,
      icon: props.icon,
      children: props.children,
      disabled: props.disabled,
      closable: props.closable,
      closeIcon: props.closeIcon,
      forceRender: props.forceRender,
      destroyOnHidden: props.destroyOnHidden ?? props.destroyInactiveTabPane,
      class: props.class,
      style: props.style,
    });
    cleanup(unregister);
    return <View style={{ display: "none" }} />;
  }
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

  const childPanes = signal<Tab[]>([]);
  const registerPane = (pane: Tab) => {
    childPanes.update((prev) => [...prev, pane]);
    return () => {
      childPanes.update((prev) => prev.filter((item) => item.key !== pane.key));
    };
  };
  const items = () => (props.items !== undefined ? props.items : (childPanes() as unknown as Item[]));
  const firstKey = () => items().find((it) => !it.disabled)?.key ?? items()[0]?.key ?? "";

  const [activeKey, setActiveKey] = useMergedState<string>(firstKey, {
    value: () => props.activeKey,
    defaultValue: () => props.defaultActiveKey,
    onChange: (next) => props.onChange?.(next),
  });

  const resolvedActiveKey = () => {
    const k = activeKey();
    const list = items();
    if (k && list.some((it) => it.key === k)) return k;
    return firstKey();
  };

  const layouts = signal<Record<string, TabRect>>({});
  const hoveredKey = signal<string | null>(null);
  const inkOffset = createAnimatedValue(0);
  const inkSize = signal(0);
  const inkRef = signal<ViewRef | null>(null);
  let hasAnimatedOnce = false;
  let lastInkOffset: number | undefined;
  let lastInkSize: number | undefined;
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
    const isRtl = cfg.direction() === "rtl";
    if (raw === "start") return isRtl ? "right" : "left";
    if (raw === "end") return isRtl ? "left" : "right";
    if (raw === "left" || raw === "right" || raw === "bottom") return raw;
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
    const key = resolvedActiveKey();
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

    const nextLen = Math.max(0, len);
    if (hasAnimatedOnce && token().motion !== false && lastInkSize !== undefined && Math.abs(lastInkSize - nextLen) > 0.5) {
      inkRef()?.animateLayout?.({
        type: "bezier",
        bezier: [0.645, 0.045, 0.355, 1],
        duration: 300,
      });
    }
    lastInkSize = nextLen;
    inkSize.set(nextLen);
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
          transitionDuration: token().motion === false ? 0 : 300,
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
        transitionDuration: token().motion === false ? 0 : 300,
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
            const isActive = () => resolvedActiveKey() === tab().key;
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
              transitionDuration: token().motion === false ? 0 : 200,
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
              const isTop = () => placement() === "top";
              const isBottom = () => placement() === "bottom";
              const isLeft = () => placement() === "left";
              const isRight = () => placement() === "right";
              return {
                minHeight: cardH,
                backgroundColor: isActive() ? activeBg : inactiveBg,
                borderWidth: 1,
                borderColor: token().colorBorderSecondary,
                marginBottom: isTop() && isActive() ? -1 : 0,
                marginTop: isBottom() && isActive() ? -1 : 0,
                marginRight: isLeft() && isActive() ? -1 : 0,
                marginLeft: isRight() && isActive() ? -1 : 0,
                zIndex: isActive() ? 1 : 0,
                borderBottomColor: isTop() && isActive() ? activeBg : token().colorBorderSecondary,
                borderTopColor: isBottom() && isActive() ? activeBg : token().colorBorderSecondary,
                borderRightColor: isLeft() && isActive() ? activeBg : token().colorBorderSecondary,
                borderLeftColor: isRight() && isActive() ? activeBg : token().colorBorderSecondary,
                borderTopLeftRadius: isTop() || isLeft() ? r : 0,
                borderTopRightRadius: isTop() || isRight() ? r : 0,
                borderBottomLeftRadius: isBottom() || isLeft() ? r : 0,
                borderBottomRightRadius: isBottom() || isRight() ? r : 0,
                transitionProperty: "background-color, border-color, color",
                transitionDuration: token().motion === false ? 0 : 200,
              };
            };

            const handleTabKeyDown = (e: { key: string }) => {
              if (isDis()) return;
              const list = items();
              if (!list.length) return;
              let nextIdx = -1;
              const curIdx = list.findIndex((it) => it.key === tab().key);
              if (e.key === "Home") {
                nextIdx = list.findIndex((it) => !it.disabled);
              } else if (e.key === "End") {
                for (let i = list.length - 1; i >= 0; i -= 1) {
                  if (!list[i]?.disabled) {
                    nextIdx = i;
                    break;
                  }
                }
              } else if (
                (!isVertical() && (e.key === "ArrowRight" || e.key === "ArrowLeft")) ||
                (isVertical() && (e.key === "ArrowDown" || e.key === "ArrowUp"))
              ) {
                const isRtlHoriz = !isVertical() && cfg.direction() === "rtl";
                const step =
                  e.key === "ArrowDown"
                    ? 1
                    : e.key === "ArrowUp"
                      ? -1
                      : e.key === "ArrowRight"
                        ? (isRtlHoriz ? -1 : 1)
                        : (isRtlHoriz ? 1 : -1);
                let idx = curIdx;
                for (let i = 0; i < list.length; i += 1) {
                  idx = idx < 0 ? (step === 1 ? 0 : list.length - 1) : (idx + step + list.length) % list.length;
                  if (!list[idx]?.disabled) {
                    nextIdx = idx;
                    break;
                  }
                }
              }
              if (nextIdx >= 0 && list[nextIdx]) {
                handleTabPress(list[nextIdx]!);
              }
            };

            let removePressHandled = false;
            return (
              <View
                role="tab"
                disabled={isDis()}
                focusable={!isDis()}
                focusVisibleStyle={{
                  outlineWidth: 2,
                  outlineOffset: 1,
                  outlineColor: token().colorPrimaryBorder,
                  outlineStyle: "solid",
                }}
                onKeyDown={handleTabKeyDown}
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
                <If when={tab().icon !== undefined && tab().icon !== null && tab().icon !== false}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    {renderTintedNode(tab().icon, fgColor, { fontSize: tabFontSize(), color: fgColor() })}
                  </View>
                </If>
                {renderTintedNode(tab().label, fgColor, labelStyle())}
                <If when={isEditable() && tab().closable !== false}>
                  <View
                    role="button"
                    disabled={isDis()}
                    focusable={!isDis()}
                    focusVisibleStyle={{
                      outlineWidth: 2,
                      outlineOffset: 1,
                      outlineColor: token().colorPrimaryBorder,
                      outlineStyle: "solid",
                    }}
                    class={semantic().classes.remove}
                    accessibilityLabel={cfg.locale().global.close}
                    hoverStyle={isDis() ? undefined : { opacity: 0.7 }}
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
                      {renderTintedNode(tab().closeIcon ?? props.removeIcon, () => token().colorIcon)}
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
            focusable
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineOffset: 1,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }}
            accessibilityLabel="Add tab"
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
              borderTopLeftRadius: placement() === "top" || placement() === "left" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderTopRightRadius: placement() === "top" || placement() === "right" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderBottomLeftRadius: placement() === "bottom" || placement() === "left" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderBottomRightRadius: placement() === "bottom" || placement() === "right" ? (size() === "small" ? token().borderRadius : token().borderRadiusLG) : 0,
              borderWidth: 1,
              borderColor: token().colorBorderSecondary,
              backgroundColor: token().colorBgContainer,
              cursor: "pointer",
            }}
          >
            <If when={props.addIcon !== undefined} else={<Plus size={13} color={token().colorText} />}>
              {renderTintedNode(props.addIcon, () => token().colorText)}
            </If>
          </View>
        </If>

        <If when={!isCard() && inkSize() > 0}>
          <View ref={(el) => inkRef.set(el)} class={semantic().classes.indicator} style={mergeStyles(inkStyle(), semantic().styles.indicator)} />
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
              style={{
                flex: 1,
                marginBottom: isCard() && placement() === "top" ? -1 : 0,
                marginTop: isCard() && placement() === "bottom" ? -1 : 0,
              }}
              contentStyle={{ flexGrow: props.centered ? 1 : 0 }}
            >
              {tabNodes}
            </Scroll>
          }
        >
          <Scroll scrollbar={false} style={{ flex: 1, minHeight: 0 }}>
            {tabNodes}
          </Scroll>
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
            const isActive = () => resolvedActiveKey() === tab().key;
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
      <If when={props.items === undefined && props.children !== undefined}>
        <TabsCollectionContext.Provider value={{ registerPane }}>
          <View style={{ display: "none" }}>{props.children}</View>
        </TabsCollectionContext.Provider>
      </If>
      {renderTabBar()}
      {renderBody()}
    </View>
  );
}

export const Tabs = Object.assign(TabsComponent, {
  TabPane,
});

export default Tabs;
