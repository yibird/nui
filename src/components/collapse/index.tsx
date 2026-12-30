import { Animated, batch, cleanup, computed, context, createAnimatedValue, effect, signal, View } from "nsh";
import type { JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { Button } from "nsh/base";
import { useMergedState } from "../_hooks";
import { EASE_IN_OUT } from "../_constant/motion";
import { isArray, isNullish } from "../_utils/is";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNames, type SemanticStyles } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig } from "../config-provider";
import { Right } from "../_icons";
import type { CollapsibleType, ExpandIconPlacement, CollapseSemanticName, CollapsePanelInfo, CollapseProps, CollapsePanelProps } from "./types";

export type { CollapsibleType, ExpandIconPlacement, CollapseSemanticName, CollapsePanelInfo, CollapseItemType, CollapseProps, CollapsePanelProps } from "./types";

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
  if (isNullish(val)) return [];
  if (isArray(val)) return val.map(String);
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
  const isHeaderOnly = () => mergedCollapsible() === "header";
  const showArrow = () => props.showArrow !== false;
  const iconPlacement = () => ctx.expandIconPlacement();

  const hasOpened = signal(active());
  const bodyVisible = signal(active());
  const itemRef = signal<ViewRef | null>(null);
  let hasMounted = false;
  const rotateAnim = createAnimatedValue(active() ? 90 : 0);
  const contentOpacity = createAnimatedValue(active() ? 1 : 0);
  const contentSlideY = createAnimatedValue(active() ? 0 : -6);
  let animGen = 0;
  let activeAnim: { stop: () => void } | null = null;
  let activeRotAnim: { stop: () => void } | null = null;

  cleanup(() => {
    animGen += 1;
    activeAnim?.stop();
    activeAnim = null;
    activeRotAnim?.stop();
    activeRotAnim = null;
  });

  effect(() => {
    const open = active();
    const gen = ++animGen;
    activeAnim?.stop();
    activeRotAnim?.stop();
    activeRotAnim = null;
    const useMotion = token().motion !== false;
    if (!hasMounted) {
      hasMounted = true;
      batch(() => {
        if (open) hasOpened.set(true);
        bodyVisible.set(open);
        rotateAnim.set(open ? 90 : 0);
        contentOpacity.set(open ? 1 : 0);
        contentSlideY.set(open ? 0 : -6);
      });
      activeAnim = null;
      return;
    }
    if (useMotion && open) {
      itemRef()?.animateLayout?.({
        type: "bezier",
        bezier: [0.645, 0.045, 0.355, 1],
        duration: 200,
      });
    }
    if (open) {
      hasOpened.set(true);
      bodyVisible.set(true);
      if (!useMotion) {
        batch(() => {
          rotateAnim.set(90);
          contentOpacity.set(1);
          contentSlideY.set(0);
        });
        activeAnim = null;
        return;
      }
      const anim = Animated.parallel([
        Animated.timing(rotateAnim, { toValue: 90, duration: 300, easing: EASE_IN_OUT }),
        Animated.timing(contentOpacity, { toValue: 1, duration: 200, easing: EASE_IN_OUT }),
        Animated.timing(contentSlideY, { toValue: 0, duration: 200, easing: EASE_IN_OUT }),
      ]);
      activeAnim = anim;
      anim.start();
    } else {
      if (!useMotion) {
        batch(() => {
          rotateAnim.set(0);
          contentOpacity.set(0);
          contentSlideY.set(-6);
          bodyVisible.set(false);
        });
        activeAnim = null;
        return;
      }
      const rotAnim = Animated.timing(rotateAnim, { toValue: 0, duration: 240, easing: EASE_IN_OUT });
      activeRotAnim = rotAnim;
      rotAnim.start(({ finished }) => {
        if (finished && activeRotAnim === rotAnim) activeRotAnim = null;
      });
      const anim = Animated.parallel([
        Animated.timing(contentOpacity, { toValue: 0, duration: 180, easing: EASE_IN_OUT }),
        Animated.timing(contentSlideY, { toValue: -6, duration: 180, easing: EASE_IN_OUT }),
      ]);
      activeAnim = anim;
      anim.start(({ finished }) => {
        if (finished && gen === animGen && !active()) {
          activeAnim = null;
          itemRef()?.animateLayout?.({
            type: "bezier",
            bezier: [0.645, 0.045, 0.355, 1],
            duration: 180,
          });
          bodyVisible.set(false);
        }
      });
    }
  });

  const headerPad = () => {
    const t = token();
    const s = ctx.size();
    const g = ctx.ghost();
    if (s === "small") {
      return {
        paddingVertical: t.paddingXS,
        paddingLeft: g ? 0 : iconPlacement() === "start" && showArrow() ? t.paddingXS : t.paddingSM,
        paddingRight: g ? 0 : t.paddingSM,
      };
    }
    if (s === "large") {
      return {
        paddingVertical: t.padding,
        paddingLeft: g ? 0 : iconPlacement() === "start" && showArrow() ? t.padding : t.paddingLG,
        paddingRight: g ? 0 : t.paddingLG,
      };
    }
    return {
      paddingVertical: t.paddingSM,
      paddingLeft: g ? 0 : t.padding,
      paddingRight: g ? 0 : t.padding,
    };
  };
  const bodyPad = () => {
    const t = token();
    const s = ctx.size();
    if (ctx.ghost()) return { paddingVertical: t.paddingSM, paddingHorizontal: 0 };
    if (!ctx.bordered()) {
      const h = s === "small" ? t.paddingSM : s === "large" ? t.paddingLG : t.padding;
      const b = s === "small" ? t.paddingSM : t.isCompact ? t.padding : h;
      return { paddingTop: t.paddingXXS, paddingBottom: b, paddingHorizontal: h };
    }
    if (s === "small") return { paddingVertical: t.paddingSM, paddingHorizontal: t.paddingSM };
    if (s === "large") return { paddingVertical: t.paddingLG, paddingHorizontal: t.paddingLG };
    return { paddingVertical: t.padding, paddingHorizontal: t.isCompact ? t.paddingLG : t.padding };
  };
  const iconExtraStart = () => {
    if (iconPlacement() !== "start" || ctx.ghost()) return 0;
    const s = ctx.size();
    return s === "small" ? 4 : s === "large" ? 8 : 0;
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
        <Right size={12} color={isDisabled() ? token().colorTextDisabled : token().colorTextSecondary} />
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
              height: ctx.size() === "large" ? 24 : 22,
              alignItems: "center",
              justifyContent: "center",
              marginRight: iconPlacement() === "start" ? 12 : 0,
              marginLeft: iconPlacement() === "end" ? 12 : iconExtraStart(),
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
            height: ctx.size() === "large" ? 24 : 22,
            alignItems: "center",
            justifyContent: "center",
            marginRight: iconPlacement() === "start" ? 12 : 0,
            marginLeft: iconPlacement() === "end" ? 12 : iconExtraStart(),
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
    if (bodyVisible() || active()) return true;
    if (props.forceRender) return true;
    return !ctx.destroyOnHidden() && hasOpened();
  });

  return (
    <View
      ref={(el) => itemRef.set(el)}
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
        role={isIconOnly() || isHeaderOnly() ? undefined : "button"}
        focusable={!isDisabled() && !isIconOnly() && !isHeaderOnly()}
        focusVisibleStyle={{
          outlineWidth: 2,
          outlineOffset: 1,
          outlineColor: token().colorPrimaryBorder,
          outlineStyle: "solid",
        }}
        onKeyDown={
          isDisabled() || isIconOnly() || isHeaderOnly()
            ? undefined
            : (e) => {
                if (e.key === "Enter" || e.key === " ") handleHeaderPress();
              }
        }
        onPress={isHeaderOnly() ? undefined : handleHeaderPress}
        class={cx(
          ctx.classes().header,
          props.classes?.header,
          props.headerClass,
        )}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "flex-start",
            ...headerPad(),
            cursor: isDisabled() ? "not-allowed" : isIconOnly() || isHeaderOnly() ? "default" : "pointer",
            backgroundColor: ctx.ghost() || !ctx.bordered() ? "transparent" : token().colorFillAlter,
            transitionProperty: "background-color",
            transitionDuration: token().motion === false ? 0 : 300,
          },
          ctx.styles().header,
          props.styles?.header,
        )}
      >
        <If when={iconPlacement() === "start"}>{renderIcon}</If>
        <View style={{ flex: 1, flexShrink: 1, minWidth: 0, alignItems: isHeaderOnly() ? "flex-start" : "stretch" }}>
          <View
            role={isHeaderOnly() ? "button" : undefined}
            focusable={isHeaderOnly() && !isDisabled() ? true : undefined}
            focusVisibleStyle={
              isHeaderOnly()
                ? {
                    outlineWidth: 2,
                    outlineOffset: 1,
                    outlineColor: token().colorPrimaryBorder,
                    outlineStyle: "solid",
                  }
                : undefined
            }
            onKeyDown={
              isHeaderOnly() && !isDisabled()
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") ctx.toggle(props.panelKey);
                  }
                : undefined
            }
            onPress={isHeaderOnly() && !isDisabled() ? () => ctx.toggle(props.panelKey) : undefined}
            class={cx(ctx.classes().title, props.classes?.title)}
            style={mergeStyles(
              {
                alignSelf: isHeaderOnly() ? "flex-start" : undefined,
                cursor: isHeaderOnly() && !isDisabled() ? "pointer" : undefined,
              },
              ctx.styles().title,
              props.styles?.title,
            )}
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
              display: bodyVisible() ? "flex" : "none",
              flexDirection: "column",
              ...bodyPad(),
              backgroundColor: ctx.ghost() || !ctx.bordered() ? "transparent" : token().colorBgContainer,
              borderTopWidth: ctx.ghost() || !ctx.bordered() ? 0 : 1,
              borderTopColor: token().colorBorder,
              opacity: contentOpacity,
              transform: [{ translateY: contentSlideY }],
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

  const activeKeySet = computed(() => new Set(activeKeys()));

  const ctxValue: CollapseContextValue = {
    isActive: (key) => activeKeySet().has(key),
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
          <Each of={props.items ?? []} key={(item, idx) => String(item.key ?? idx)}>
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
