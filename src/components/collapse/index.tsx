import { Animated, cleanup, computed, context, createAnimatedValue, Easing, effect, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import {
  resolveSemantic,
  type SemanticClassNames,
  type SemanticClassNamesType,
  type SemanticStyles,
  type SemanticStylesType,
} from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, type SizeType } from "../config-provider";
import { Icon } from "../icon";

export type CollapsibleType = "header" | "icon" | "disabled";
export type ExpandIconPlacement = "start" | "end";

export type CollapseSemanticName = "root" | "header" | "title" | "body" | "icon";

export interface CollapsePanelInfo {
  isActive?: boolean;
  header?: JSX.Element;
  showArrow?: boolean;
  forceRender?: boolean;
  extra?: JSX.Element;
  collapsible?: CollapsibleType;
}

export interface CollapseItemType {
  key?: string | number;
  label?: JSX.Element;
  children?: JSX.Element;
  content?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  collapsible?: CollapsibleType;
  forceRender?: boolean;
  headerClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<SemanticClassNames<CollapseSemanticName>>;
  styles?: Partial<SemanticStyles<CollapseSemanticName>>;
}

export interface CollapseProps {
  activeKey?: Array<string | number> | string | number;
  defaultActiveKey?: Array<string | number> | string | number;
  accordion?: boolean;
  destroyOnHidden?: boolean;
  bordered?: boolean;
  ghost?: boolean;
  collapsible?: CollapsibleType;
  expandIcon?: (panelProps: CollapsePanelInfo) => JSX.Element;
  expandIconPlacement?: ExpandIconPlacement;
  /** @deprecated Alias for `expandIconPlacement` */
  expandIconPosition?: ExpandIconPlacement;
  size?: SizeType;
  items?: CollapseItemType[];
  labelRender?: (params: { item: CollapseItemType; index: number }) => JSX.Element;
  contentRender?: (params: { item: CollapseItemType; index: number }) => JSX.Element;
  onChange?: (keys: string[]) => void;
  classes?: SemanticClassNamesType<CollapseProps, CollapseSemanticName>;
  styles?: SemanticStylesType<CollapseProps, CollapseSemanticName>;
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface CollapsePanelProps {
  key?: string | number;
  panelKey?: string | number;
  itemKey?: string | number;
  id?: string;
  header?: JSX.Element;
  showArrow?: boolean;
  forceRender?: boolean;
  extra?: JSX.Element;
  collapsible?: CollapsibleType;
  classes?: Partial<SemanticClassNames<CollapseSemanticName>>;
  styles?: Partial<SemanticStyles<CollapseSemanticName>>;
  prefixCls?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

interface CollapseContextValue {
  isActive: (key: string) => boolean;
  toggle: (key: string) => void;
  bordered: () => boolean;
  ghost: () => boolean;
  collapsible: () => CollapsibleType | undefined;
  expandIcon: () => ((panelProps: CollapsePanelInfo) => JSX.Element) | undefined;
  expandIconPlacement: () => ExpandIconPlacement;
  size: () => "small" | "middle" | "large";
  destroyOnHidden: () => boolean;
  classes: () => SemanticClassNames<CollapseSemanticName>;
  styles: () => SemanticStyles<CollapseSemanticName>;
  registerPanel?: (id: string) => () => void;
  isFirstPanel?: (id: string) => boolean;
}

const CollapseContext = context<CollapseContextValue>({
  isActive: () => false,
  toggle: () => {},
  bordered: () => true,
  ghost: () => false,
  collapsible: () => undefined,
  expandIcon: () => undefined,
  expandIconPlacement: () => "start",
  size: () => "middle",
  destroyOnHidden: () => false,
  classes: () => ({}),
  styles: () => ({}),
});

function toActiveKeyArray(val: Array<string | number> | string | number | undefined): string[] {
  if (val === undefined || val === null) return [];
  if (Array.isArray(val)) return val.map(String);
  return [String(val)];
}

function CollapseItemView(props: {
  panelKey: string;
  label?: JSX.Element;
  content?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  collapsible?: CollapsibleType;
  forceRender?: boolean;
  headerClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<SemanticClassNames<CollapseSemanticName>>;
  styles?: Partial<SemanticStyles<CollapseSemanticName>>;
  isFirst?: boolean;
}): JSX.Element {
  const { token } = useToken();
  const ctx = CollapseContext();

  const active = computed(() => ctx.isActive(props.panelKey));
  const mergedCollapsible = () => props.collapsible ?? ctx.collapsible();
  const isDisabled = () => mergedCollapsible() === "disabled";
  const isIconOnly = () => mergedCollapsible() === "icon";
  const showArrow = () => props.showArrow !== false;
  const iconPlacement = () => ctx.expandIconPlacement();

  const rotateAnim = createAnimatedValue(active() ? 90 : 0);
  const contentOpacity = createAnimatedValue(active() ? 1 : 0);

  effect(() => {
    const open = active();
    const ease = Easing.bezier(0.645, 0.045, 0.355, 1);
    Animated.timing(rotateAnim, { toValue: open ? 90 : 0, duration: 200, easing: ease }).start();
    Animated.timing(contentOpacity, { toValue: open ? 1 : 0, duration: 200, easing: ease }).start();
  });

  const padV = () => {
    const s = ctx.size();
    return s === "small" ? 8 : s === "large" ? 16 : 12;
  };
  const padH = () => {
    const s = ctx.size();
    return ctx.ghost() ? 0 : s === "small" ? 12 : s === "large" ? 20 : 16;
  };

  const handleHeaderPress = () => {
    if (isDisabled() || isIconOnly()) return;
    ctx.toggle(props.panelKey);
  };

  const handleIconPress = () => {
    if (isDisabled()) return;
    ctx.toggle(props.panelKey);
  };

  const panelInfo = (): CollapsePanelInfo => ({
    isActive: active(),
    header: props.label,
    showArrow: showArrow(),
    forceRender: props.forceRender,
    extra: props.extra,
    collapsible: mergedCollapsible(),
  });

  const renderIcon = () => {
    if (!showArrow()) return null;
    const customIcon = ctx.expandIcon();
    const iconContent = customIcon ? (
      customIcon(panelInfo())
    ) : (
      <View
        style={{
          transform: [{ rotate: rotateAnim.interpolate({ inputRange: [0, 90], outputRange: ["0deg", "90deg"] }) }],
        }}
      >
        <Icon
          name="right"
          size={12}
          color={isDisabled() ? token().colorTextDisabled : token().colorTextSecondary}
        />
      </View>
    );

    if (isIconOnly()) {
      return (
        <Button
          disabled={isDisabled()}
          onPress={handleIconPress}
          class={cx(ctx.classes().icon, props.classes?.icon)}
          style={mergeStyles(
            {
              alignItems: "center",
              justifyContent: "center",
              marginRight: iconPlacement() === "start" ? 10 : 0,
              marginLeft: iconPlacement() === "end" ? 10 : 0,
              cursor: isDisabled() ? "not-allowed" : "pointer",
            },
            ctx.styles().icon,
            props.styles?.icon,
          )}
        >
          {iconContent}
        </Button>
      );
    }

    return (
      <View
        class={cx(ctx.classes().icon, props.classes?.icon)}
        style={mergeStyles(
          {
            alignItems: "center",
            justifyContent: "center",
            marginRight: iconPlacement() === "start" ? 10 : 0,
            marginLeft: iconPlacement() === "end" ? 10 : 0,
          },
          ctx.styles().icon,
          props.styles?.icon,
        )}
      >
        {iconContent}
      </View>
    );
  };

  const shouldRenderBody = computed(() => {
    if (active()) return true;
    if (props.forceRender) return true;
    return false;
  });

  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          borderTopWidth: props.isFirst || ctx.ghost() ? 0 : 1,
          borderTopColor: token().colorBorder,
        },
        props.style,
      )}
    >
      <View
        role="button"
        onPress={handleHeaderPress}
        class={cx(
          ctx.classes().header,
          props.classes?.header,
          props.headerClass,
        )}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: padV(),
            paddingHorizontal: padH(),
            cursor: isDisabled() ? "not-allowed" : isIconOnly() ? "default" : "pointer",
            opacity: isDisabled() ? 0.55 : 1,
            backgroundColor: ctx.ghost() || !ctx.bordered() ? "transparent" : token().colorFillAlter,
          },
          ctx.styles().header,
          props.styles?.header,
        )}
      >
        <If when={iconPlacement() === "start"}>{renderIcon}</If>
        <View
          class={cx(ctx.classes().title, props.classes?.title)}
          style={mergeStyles({ flex: 1, flexShrink: 1 }, ctx.styles().title, props.styles?.title)}
        >
          {() =>
            renderNode(props.label, {
              fontSize: ctx.size() === "large" ? token().fontSizeLG : token().fontSize,
              lineHeight: ctx.size() === "large" ? 24 : 22,
              color: isDisabled() ? token().colorTextDisabled : token().colorTextHeading,
              fontWeight: "400",
            })
          }
        </View>
        <If when={props.extra !== undefined && props.extra !== null && props.extra !== false}>
          <View style={{ marginLeft: 8, flexShrink: 0 }}>
            {() => renderNode(props.extra)}
          </View>
        </If>
        <If when={iconPlacement() === "end"}>{renderIcon}</If>
      </View>

      <If when={shouldRenderBody()}>
        <View
          class={cx(ctx.classes().body, props.classes?.body)}
          style={mergeStyles(
            {
              display: active() ? "flex" : "none",
              flexDirection: "column",
              paddingVertical: padV(),
              paddingHorizontal: padH(),
              backgroundColor: ctx.ghost() ? "transparent" : token().colorBgContainer,
              borderTopWidth: ctx.ghost() || !ctx.bordered() ? 0 : 1,
              borderTopColor: token().colorBorderSecondary,
              opacity: contentOpacity,
            },
            ctx.styles().body,
            props.styles?.body,
          )}
        >
          {() =>
            renderNode(props.content, {
              fontSize: token().fontSize,
              lineHeight: 22,
              color: token().colorText,
            })
          }
        </View>
      </If>
    </View>
  );
}

export function CollapsePanel(props: CollapsePanelProps): JSX.Element {
  const ctx = CollapseContext();
  const uid = genUid("collapse-panel");
  if (ctx.registerPanel) {
    const unregister = ctx.registerPanel(uid);
    cleanup(unregister);
  }
  const resolvedKey = () => String(props.panelKey ?? props.itemKey ?? props.key ?? props.id ?? uid);
  return (
    <CollapseItemView
      panelKey={resolvedKey()}
      label={props.header}
      content={props.children}
      extra={props.extra}
      showArrow={props.showArrow}
      collapsible={props.collapsible}
      forceRender={props.forceRender}
      class={props.class}
      style={props.style}
      classes={props.classes}
      styles={props.styles}
      isFirst={ctx.isFirstPanel ? ctx.isFirstPanel(uid) : false}
    />
  );
}

function CollapseBase(props: CollapseProps): JSX.Element {
  const cfg = useConfig();
  const { token } = useToken();

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const isBordered = () => (props.ghost ? false : props.bordered !== false);
  const isGhost = () => Boolean(props.ghost);
  const mergedSize = () => normalizeSize(props.size ?? cfg.componentSize());
  const placement = (): ExpandIconPlacement =>
    props.expandIconPlacement ?? props.expandIconPosition ?? "start";

  const [activeKeys, setActiveKeys] = useMergedState<string[]>(
    () => {
      const init = toActiveKeyArray(props.defaultActiveKey);
      return props.accordion ? init.slice(0, 1) : init;
    },
    {
      value: () => (props.activeKey !== undefined ? toActiveKeyArray(props.activeKey) : undefined),
      onChange: (next) => props.onChange?.(next),
    },
  );

  const panelIds = signal<string[]>([]);
  const registerPanel = (id: string): (() => void) => {
    panelIds.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
    return () => {
      panelIds.update((prev) => prev.filter((item) => item !== id));
    };
  };
  const isFirstPanel = (id: string): boolean => {
    const list = panelIds();
    const idx = list.indexOf(id);
    return idx === -1 || idx === 0;
  };

  const ctxValue: CollapseContextValue = {
    isActive: (key) => activeKeys().includes(key),
    toggle: (key) => {
      const cur = activeKeys();
      const exists = cur.includes(key);
      let next: string[];
      if (props.accordion) {
        next = exists ? [] : [key];
      } else {
        next = exists ? cur.filter((k) => k !== key) : [...cur, key];
      }
      setActiveKeys(next);
    },
    bordered: isBordered,
    ghost: isGhost,
    collapsible: () => props.collapsible,
    expandIcon: () => props.expandIcon,
    expandIconPlacement: placement,
    size: mergedSize,
    destroyOnHidden: () => Boolean(props.destroyOnHidden),
    classes: () => sem().classes,
    styles: () => sem().styles,
    registerPanel,
    isFirstPanel,
  };

  return (
    <CollapseContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class, sem().classes.root)}
        style={mergeStyles(
          {
            borderWidth: isBordered() ? 1 : 0,
            borderColor: token().colorBorder,
            borderRadius: isGhost() ? 0 : token().borderRadiusLG,
            backgroundColor: isGhost() ? "transparent" : token().colorFillAlter,
            overflow: isGhost() ? "visible" : "hidden",
          },
          sem().styles.root,
          props.style,
        )}
      >
        <If when={Boolean(props.items && props.items.length > 0)}>
          <Each of={props.items ?? []}>
            {(item, idx) => (
              <CollapseItemView
                panelKey={String(item().key ?? idx())}
                label={
                  props.labelRender
                    ? props.labelRender({ item: item(), index: idx() })
                    : item().label
                }
                content={
                  props.contentRender
                    ? props.contentRender({ item: item(), index: idx() })
                    : (item().content ?? item().children)
                }
                extra={item().extra}
                showArrow={item().showArrow}
                collapsible={item().collapsible}
                forceRender={item().forceRender}
                headerClass={item().headerClass}
                class={item().class}
                style={item().style}
                classes={item().classes}
                styles={item().styles}
                isFirst={idx() === 0}
              />
            )}
          </Each>
        </If>
        <If when={!props.items || props.items.length === 0}>
          {props.children}
        </If>
      </View>
    </CollapseContext.Provider>
  );
}

export const Collapse = Object.assign(CollapseBase, {
  Panel: CollapsePanel,
});

export default Collapse;
