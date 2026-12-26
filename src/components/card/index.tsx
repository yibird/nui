import { cleanup, computed, context, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";

export type CardType = "inner";
export type CardSize = "default" | "small" | "middle" | "medium";

export interface CardTabListType {
  key: string;
  label?: JSX.Element;
  /** @deprecated Please use `label` instead */
  tab?: JSX.Element;
  disabled?: boolean;
  icon?: JSX.Element;
}

export type CardSemanticName =
  | "root"
  | "header"
  | "body"
  | "extra"
  | "title"
  | "actions"
  | "cover";

export interface CardProps {
  title?: JSX.Element;
  extra?: JSX.Element;
  /** @deprecated Please use `variant` instead */
  bordered?: boolean;
  variant?: "borderless" | "outlined";
  /** @deprecated Please use `styles.header` instead */
  headStyle?: StyleProp<ViewStyle>;
  /** @deprecated Please use `styles.body` instead */
  bodyStyle?: StyleProp<ViewStyle>;
  loading?: boolean;
  hoverable?: boolean;
  id?: string;
  size?: CardSize;
  type?: CardType;
  cover?: JSX.Element;
  actions?: JSX.Element[];
  tabList?: CardTabListType[];
  tabBarExtraContent?: JSX.Element;
  activeTabKey?: string;
  defaultActiveTabKey?: string;
  onTabChange?: (key: string) => void;
  classes?: SemanticClassNamesType<CardProps, CardSemanticName>;
  styles?: SemanticStylesType<CardProps, CardSemanticName>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface CardRef {
  nativeElement?: ViewRef;
}

export type CardMetaSemanticName = "root" | "section" | "avatar" | "title" | "description";

export interface CardMetaProps {
  prefixCls?: string;
  avatar?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
  classes?: SemanticClassNamesType<CardMetaProps, CardMetaSemanticName>;
  styles?: SemanticStylesType<CardMetaProps, CardMetaSemanticName>;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface CardMetaRef {
  nativeElement?: ViewRef;
}

export interface CardGridProps {
  prefixCls?: string;
  hoverable?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onClick?: () => void;
  onPress?: () => void;
  children?: JSX.Element;
}

export interface CardGridRef {
  nativeElement?: ViewRef;
}

interface CardGridContextValue {
  registerGrid: (id: string) => void;
  unregisterGrid: (id: string) => void;
}

const CardGridContext = context<CardGridContextValue>({
  registerGrid: () => {},
  unregisterGrid: () => {},
});

function SkeletonBar(props: { width: `${number}%` | number; height?: number; color: string }): JSX.Element {
  return (
    <View
      style={{
        width: props.width,
        height: props.height ?? 14,
        borderRadius: 4,
        backgroundColor: props.color,
        animationName: "pulse",
        animationDuration: 1400,
        animationTimingFunction: "ease-in-out",
        animationIterationCount: "infinite",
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

  const headerPadH = () => (isSmall() ? 12 : isInner() ? 16 : 24);
  const headerMinH = () => (isSmall() ? 38 : isInner() ? 46 : 56);
  const bodyPad = () => (isSmall() ? 12 : isInner() ? 16 : 24);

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
            transitionProperty: "all",
            transitionDuration: 200,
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
                      fontSize: isSmall() ? token().fontSize : token().fontSizeLG,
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
                <View style={{ flexDirection: "row", alignItems: "center", gap: isSmall() ? 16 : 24, flex: 1 }}>
                  <Each of={props.tabList ?? []}>
                    {(tab) => {
                      const isActive = () => activeTab() === tab().key;
                      const isDisabled = () => Boolean(tab().disabled);
                      return (
                        <Button
                          disabled={isDisabled()}
                          selected={isActive()}
                          role="tab"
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
                            opacity: isDisabled() ? 0.45 : 1,
                          }}
                        >
                          <If when={tab().icon !== undefined}>{() => tab().icon}</If>
                          {() =>
                            renderNode(tab().label ?? tab().tab, {
                              fontSize: isSmall() ? token().fontSize : token().fontSizeLG,
                              fontWeight: isActive() ? "500" : "400",
                              color: isActive() ? token().colorPrimary : token().colorText,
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
              : {
                  padding: bodyPad(),
                },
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
              {(action, idx) => (
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    marginVertical: isSmall() ? 8 : 12,
                    borderLeftWidth: idx() > 0 ? 1 : 0,
                    borderLeftColor: token().colorBorderSecondary,
                    paddingHorizontal: 8,
                  }}
                >
                  {() =>
                    renderNode(action(), {
                      fontSize: token().fontSize,
                      color: token().colorTextSecondary,
                    })
                  }
                </View>
              )}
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
          borderWidth: 0.5,
          borderColor: token().colorBorderSecondary,
          backgroundColor: token().colorBgContainer,
          boxShadow: hovered() && isHoverable() ? token().boxShadowCard : undefined,
          zIndex: hovered() && isHoverable() ? 1 : 0,
          cursor: clickable() ? "pointer" : undefined,
          transitionProperty: "box-shadow",
          transitionDuration: 200,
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
