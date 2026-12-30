import { cleanup, computed, context, signal, View } from "nsh";
import type { JSX, TextStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { renderTintedNode } from "../_icons";
import { useToken } from "../../theme";
import type { CardProps, CardMetaProps, CardGridProps } from "./types";

export type { CardType, CardSize, CardTabListType, CardSemanticName, CardProps, CardRef, CardMetaSemanticName, CardMetaProps, CardMetaRef, CardGridProps, CardGridRef } from "./types";

interface CardGridContextValue {
  registerGrid: (id: string) => void;
  unregisterGrid: (id: string) => void;
}

const CardGridContext = context<CardGridContextValue>({
  registerGrid: () => {},
  unregisterGrid: () => {},
});

function SkeletonBar(props: { width: `${number}%` | number; height?: number; color: string }): JSX.Element {
  const { token } = useToken();
  return (
    <View
      style={{
        width: props.width,
        height: props.height ?? 14,
        borderRadius: token().borderRadiusSM,
        backgroundColor: props.color,
        animationName: token().motion === false ? undefined : "pulse",
        animationDuration: token().motion === false ? undefined : 1400,
        animationTimingFunction: token().motion === false ? undefined : "ease-in-out",
        animationIterationCount: token().motion === false ? undefined : "infinite",
      }}
    />
  );
}

function CardBase(props: CardProps): JSX.Element {
  const { token } = useToken();

  const hovered = signal(false);
  const gridIds = signal<string[]>([]);

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const isSmall = () => props.size === "small";
  const isInner = () => props.type === "inner";

  const isOutlined = computed(() => {
    if (props.variant !== undefined) return props.variant === "outlined";
    if (props.bordered !== undefined) return props.bordered;
    return true;
  });

  const [activeTab, setActiveTab] = useMergedState<string>(
    () => props.tabList?.[0]?.key ?? "",
    {
      value: () => props.activeTabKey,
      defaultValue: () => props.defaultActiveTabKey ?? props.tabList?.[0]?.key ?? "",
      onChange: (key) => props.onTabChange?.(key),
    },
  );

  const hasHeader = computed(
    () =>
      (props.title !== undefined && props.title !== null && props.title !== false) ||
      (props.extra !== undefined && props.extra !== null && props.extra !== false) ||
      Boolean(props.tabList && props.tabList.length > 0),
  );

  const hasTitleOrExtra = computed(
    () =>
      (props.title !== undefined && props.title !== null && props.title !== false) ||
      (props.extra !== undefined && props.extra !== null && props.extra !== false),
  );

  const hasTabs = computed(() => Boolean(props.tabList && props.tabList.length > 0));
  const hasGrid = computed(() => gridIds().length > 0);

  const headerPadH = () => (isSmall() ? 12 : token().paddingLG);
  const headerMinH = () => (isSmall() ? (token().isCompact ? 28 : 38) : token().isCompact ? 38 : 56);
  const bodyPad = () =>
    isSmall()
      ? { padding: 12 }
      : isInner()
        ? { paddingVertical: token().padding, paddingHorizontal: token().paddingLG }
        : { padding: token().paddingLG };

  const gridCtx: CardGridContextValue = {
    registerGrid: (id) => {
      gridIds.update((list) => (list.includes(id) ? list : [...list, id]));
    },
    unregisterGrid: (id) => {
      gridIds.update((list) => list.filter((item) => item !== id));
    },
  };

  const renderSkeleton = (): JSX.Element => (
    <View style={{ gap: 12 }}>
      <SkeletonBar width="38%" height={16} color={token().colorFillSecondary} />
      <View style={{ gap: 10, marginTop: 4 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <SkeletonBar width="22%" color={token().colorFillTertiary} />
          <SkeletonBar width="36%" color={token().colorFillSecondary} />
          <SkeletonBar width="28%" color={token().colorFillTertiary} />
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <SkeletonBar width="42%" color={token().colorFillSecondary} />
          <SkeletonBar width="18%" color={token().colorFillTertiary} />
          <SkeletonBar width="30%" color={token().colorFillSecondary} />
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <SkeletonBar width="28%" color={token().colorFillTertiary} />
          <SkeletonBar width="48%" color={token().colorFillSecondary} />
        </View>
      </View>
    </View>
  );

  return (
    <CardGridContext.Provider value={gridCtx}>
      <View
        class={cx(props.rootClass, props.class, sem().classes.root)}
        onMouseEnter={() => {
          if (props.hoverable) hovered.set(true);
        }}
        onMouseLeave={() => {
          if (props.hoverable) hovered.set(false);
        }}
        style={mergeStyles(
          {
            backgroundColor: token().colorBgContainer,
            borderRadius: isInner() ? token().borderRadius : token().borderRadiusLG,
            borderWidth: isOutlined() ? 1 : 0,
            borderColor: hovered() && props.hoverable ? "transparent" : token().colorBorderSecondary,
            boxShadow: hovered() && props.hoverable ? token().boxShadowCard : undefined,
            overflow: "hidden",
            cursor: props.hoverable ? "pointer" : undefined,
            transitionProperty: "box-shadow, border-color",
            transitionDuration: token().motion === false ? 0 : 200,
          },
          sem().styles.root,
          props.style,
        )}
      >
        <If when={hasHeader()}>
          <View
            class={sem().classes.header}
            style={mergeStyles(
              {
                borderBottomWidth: 1,
                borderBottomColor: token().colorBorderSecondary,
                backgroundColor: isInner() ? token().colorFillAlter : "transparent",
                paddingHorizontal: headerPadH(),
              },
              props.headStyle,
              sem().styles.header,
            )}
          >
            <If when={hasTitleOrExtra()}>
              <View
                style={{
                  minHeight: headerMinH(),
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <View
                  class={sem().classes.title}
                  style={mergeStyles({ flex: 1, flexShrink: 1 }, sem().styles.title)}
                >
                  {() =>
                    renderNode(props.title, {
                      fontSize: isSmall() || isInner() ? token().fontSize : token().fontSizeLG,
                      fontWeight: "600",
                      color: token().colorTextHeading,
                    } as TextStyle)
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

            <If when={hasTabs()}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: -1,
                }}
              >
                <View
                  onKeyDown={(e) => {
                    const list = props.tabList ?? [];
                    if (!list.length || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
                    const step = e.key === "ArrowRight" ? 1 : -1;
                    let idx = list.findIndex((t) => t.key === activeTab());
                    for (let i = 0; i < list.length; i += 1) {
                      idx = idx < 0 ? (step === 1 ? 0 : list.length - 1) : (idx + step + list.length) % list.length;
                      if (!list[idx]?.disabled) {
                        setActiveTab(list[idx]!.key);
                        break;
                      }
                    }
                  }}
                  style={{ flexDirection: "row", alignItems: "center", gap: isSmall() ? 16 : 24, flex: 1 }}
                >
                  <Each of={props.tabList ?? []} key={(tab) => tab.key}>
                    {(tab) => {
                      const tabHovered = signal(false);
                      const isActive = () => activeTab() === tab().key;
                      const isDisabled = () => Boolean(tab().disabled);
                      const tabFg = () =>
                        isDisabled()
                          ? token().colorTextDisabled
                          : isActive()
                            ? token().colorPrimary
                            : tabHovered()
                              ? token().colorPrimaryHover
                              : token().colorText;
                      return (
                        <Button
                          disabled={isDisabled()}
                          selected={isActive()}
                          role="tab"
                          focusVisibleStyle={{
                            outlineWidth: 2,
                            outlineOffset: 1,
                            outlineColor: token().colorPrimaryBorder,
                            outlineStyle: "solid",
                          }}
                          onMouseEnter={() => { if (!isDisabled()) tabHovered.set(true); }}
                          onMouseLeave={() => tabHovered.set(false)}
                          onPress={() => {
                            if (!isDisabled()) setActiveTab(tab().key);
                          }}
                          style={{
                            paddingVertical: isSmall() ? 8 : 12,
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 6,
                            borderBottomWidth: 2,
                            borderBottomColor: isActive() ? token().colorPrimary : "transparent",
                            cursor: isDisabled() ? "not-allowed" : "pointer",
                            transitionProperty: "color, border-color",
                            transitionDuration: token().motion === false ? 0 : 200,
                          }}
                        >
                          <If when={tab().icon !== undefined}>
                            {() => renderTintedNode(tab().icon, tabFg, { fontSize: isSmall() ? token().fontSize : token().fontSizeLG, color: tabFg() })}
                          </If>
                          {() =>
                            renderNode(tab().label ?? tab().tab, {
                              fontSize: isSmall() ? token().fontSize : token().fontSizeLG,
                              fontWeight: "400",
                              color: tabFg(),
                            })
                          }
                        </Button>
                      );
                    }}
                  </Each>
                </View>
                <If when={props.tabBarExtraContent !== undefined && props.tabBarExtraContent !== null}>
                  <View style={{ flexShrink: 0, marginLeft: 12 }}>
                    {() => renderNode(props.tabBarExtraContent)}
                  </View>
                </If>
              </View>
            </If>
          </View>
        </If>

        <If when={props.cover !== undefined && props.cover !== null && props.cover !== false}>
          <View
            class={sem().classes.cover}
            style={mergeStyles({ overflow: "hidden" }, sem().styles.cover)}
          >
            {props.cover}
          </View>
        </If>

        <View
          class={sem().classes.body}
          style={mergeStyles(
            hasGrid() && !props.loading
              ? {
                  padding: 0,
                  flexDirection: "row",
                  flexWrap: "wrap",
                }
              : bodyPad(),
            props.bodyStyle,
            sem().styles.body,
          )}
        >
          <If when={Boolean(props.loading)}>{renderSkeleton}</If>
          <If when={!props.loading}>
            {() =>
              renderNode(props.children, {
                fontSize: token().fontSize,
                color: token().colorText,
              })
            }
          </If>
        </View>

        <If when={Boolean(props.actions && props.actions.length > 0)}>
          <View
            class={sem().classes.actions}
            style={mergeStyles(
              {
                flexDirection: "row",
                alignItems: "center",
                borderTopWidth: 1,
                borderTopColor: token().colorBorderSecondary,
                backgroundColor: token().colorBgContainer,
              },
              sem().styles.actions,
            )}
          >
            <Each of={props.actions ?? []}>
              {(action, idx) => {
                const actionHovered = signal(false);
                const actionColor = () => (actionHovered() ? token().colorPrimary : token().colorTextSecondary);
                return (
                  <View
                    onMouseEnter={() => actionHovered.set(true)}
                    onMouseLeave={() => actionHovered.set(false)}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "center",
                      marginVertical: isSmall() ? 8 : 12,
                      borderLeftWidth: idx() > 0 ? 1 : 0,
                      borderLeftColor: token().colorBorderSecondary,
                      paddingHorizontal: 8,
                      cursor: "pointer",
                    }}
                  >
                    {() =>
                      renderTintedNode(action(), actionColor, {
                        fontSize: token().fontSize,
                        color: actionColor(),
                      })
                    }
                  </View>
                );
              }}
            </Each>
          </View>
        </If>
      </View>
    </CardGridContext.Provider>
  );
}

export function CardMeta(props: CardMetaProps): JSX.Element {
  const { token } = useToken();
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  return (
    <View
      class={cx(props.class, sem().classes.root)}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 16,
        },
        sem().styles.root,
        props.style,
      )}
    >
      <If when={props.avatar !== undefined && props.avatar !== null && props.avatar !== false}>
        <View
          class={sem().classes.avatar}
          style={mergeStyles({ flexShrink: 0 }, sem().styles.avatar)}
        >
          {props.avatar}
        </View>
      </If>
      <View
        class={sem().classes.section}
        style={mergeStyles({ flex: 1, flexShrink: 1, gap: 6 }, sem().styles.section)}
      >
        <If when={props.title !== undefined && props.title !== null && props.title !== false}>
          <View
            class={sem().classes.title}
            style={sem().styles.title}
          >
            {() =>
              renderNode(props.title, {
                fontSize: token().fontSizeLG,
                fontWeight: "600",
                color: token().colorTextHeading,
              })
            }
          </View>
        </If>
        <If when={props.description !== undefined && props.description !== null && props.description !== false}>
          <View
            class={sem().classes.description}
            style={sem().styles.description}
          >
            {() =>
              renderNode(props.description, {
                fontSize: token().fontSize,
                color: token().colorTextDescription,
              })
            }
          </View>
        </If>
        <If when={props.children !== undefined && props.children !== null && props.children !== false}>
          {() => renderNode(props.children)}
        </If>
      </View>
    </View>
  );
}

export function CardGrid(props: CardGridProps): JSX.Element {
  const { token } = useToken();
  const gridCtx = CardGridContext();
  const uid = genUid("card-grid");
  const hovered = signal(false);

  gridCtx.registerGrid(uid);
  cleanup(() => gridCtx.unregisterGrid(uid));

  const isHoverable = () => props.hoverable !== false;
  const clickable = () => Boolean(props.onClick || props.onPress);

  return (
    <View
      class={props.class}
      onMouseEnter={() => {
        if (isHoverable()) hovered.set(true);
      }}
      onMouseLeave={() => {
        if (isHoverable()) hovered.set(false);
      }}
      onPress={
        clickable()
          ? () => {
              props.onClick?.();
              props.onPress?.();
            }
          : undefined
      }
      style={mergeStyles(
        {
          width: "33.3333%",
          padding: 24,
          borderRightWidth: 1,
          borderBottomWidth: 1,
          borderColor: token().colorBorderSecondary,
          backgroundColor: token().colorBgContainer,
          boxShadow: hovered() && isHoverable() ? token().boxShadowCard : undefined,
          zIndex: hovered() && isHoverable() ? 1 : 0,
          cursor: clickable() ? "pointer" : undefined,
          transitionProperty: "box-shadow",
          transitionDuration: token().motion === false ? 0 : 200,
        },
        props.style,
      )}
    >
      {() =>
        renderNode(props.children, {
          fontSize: token().fontSize,
          color: token().colorText,
        })
      }
    </View>
  );
}

export const Card = Object.assign(CardBase, {
  Meta: CardMeta,
  Grid: CardGrid,
});

export default Card;
