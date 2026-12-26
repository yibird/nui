import { Animated, context, createAnimatedValue, Easing, effect, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { Affix, type AffixProps } from "../affix";
import { useConfig } from "../config-provider";

export type AnchorDirection = "vertical" | "horizontal";
export type AnchorContainer = unknown;

export interface AnchorClickEvent {
  preventDefault: () => void;
}

export interface AnchorLinkInfo {
  title: JSX.Element;
  href: string;
}

export interface AnchorLinkBaseProps {
  href: string;
  target?: string;
  title?: JSX.Element;
  replace?: boolean;
  /** Per-link scroll offset falling back to Anchor.targetOffset / offsetTop */
  targetOffset?: number;
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface AnchorLinkEmits {
  click: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
}

export interface AnchorLinkEmitsProps {
  onClick?: AnchorLinkEmits["click"];
}

export interface AnchorLinkProps extends AnchorLinkBaseProps, AnchorLinkEmitsProps {
  depth?: number;
}

export interface AnchorLinkItemProps extends Omit<AnchorLinkBaseProps, "children"> {
  key: string | number;
  children?: AnchorLinkItemProps[];
}

export interface AnchorSemanticClassNames {
  root?: string;
  item?: string;
  itemTitle?: string;
  indicator?: string;
}

export interface AnchorSemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  indicator?: StyleProp<ViewStyle>;
}

export type AnchorClassNamesType = SemanticClassNamesType<AnchorProps, keyof AnchorSemanticClassNames>;
export type AnchorStylesType = SemanticStylesType<AnchorProps, keyof AnchorSemanticStyles>;

export interface AnchorEmits {
  click: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
  change: (currentActiveLink: string) => void;
}

export interface AnchorEmitsProps {
  onClick?: AnchorEmits["click"];
  onChange?: AnchorEmits["change"];
}

export interface AnchorProps extends AnchorEmitsProps {
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: AnchorClassNamesType;
  styles?: AnchorStylesType;
  offsetTop?: number;
  bounds?: number;
  affix?: boolean | Omit<AffixProps, "offsetTop" | "target">;
  showInkInFixed?: boolean;
  getContainer?: () => AnchorContainer;
  getCurrentAnchor?: (activeLink: string) => string;
  targetOffset?: number;
  items?: AnchorLinkItemProps[];
  direction?: AnchorDirection;
  replace?: boolean;
  children?: JSX.Element;
}

export interface AntAnchor {
  registerLink: (link: string, targetOffset?: number) => void;
  unregisterLink: (link: string) => void;
  activeLink: string | null;
  scrollTo: (link: string, linkTargetOffset?: number) => void;
  onClick: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
  direction: AnchorDirection;
}

export interface AnchorContextType {
  prefixCls: () => string;
  activeLink: () => string;
  direction: () => AnchorDirection;
  classes: () => AnchorSemanticClassNames;
  styles: () => AnchorSemanticStyles;
  registerLink: (link: string, targetOffset?: number) => void;
  unregisterLink: (link: string) => void;
  scrollTo: (link: string, linkTargetOffset?: number) => void;
  onClick: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
  reportLayout: (href: string, rect: { x: number; y: number; width: number; height: number }) => void;
  depth: number;
}

const noop = () => {};

export const AnchorContext = context<AnchorContextType | undefined>(undefined);

export function useAnchorContext(): AnchorContextType | undefined {
  return AnchorContext();
}

function findFirstHref(items?: AnchorLinkItemProps[]): string {
  if (!items || items.length === 0) return "";
  return items[0]?.href ?? "";
}

interface FlatAnchorItem {
  item: AnchorLinkItemProps;
  depth: number;
}

function flattenAnchorItems(
  items: AnchorLinkItemProps[],
  depth = 0,
  includeChildren = true,
): FlatAnchorItem[] {
  const out: FlatAnchorItem[] = [];
  for (const item of items) {
    out.push({ item, depth });
    if (includeChildren && item.children && item.children.length > 0) {
      out.push(...flattenAnchorItems(item.children, depth + 1, includeChildren));
    }
  }
  return out;
}

export function AnchorLink(props: AnchorLinkProps): JSX.Element {
  const ctx = AnchorContext();
  const { token } = useToken();
  const hovered = signal(false);

  const isHorizontal = () => (ctx?.direction() ?? "vertical") === "horizontal";
  const isActive = () => {
    const active = ctx?.activeLink() ?? "";
    return active !== "" && active === props.href;
  };
  const depth = () => props.depth ?? ctx?.depth ?? 0;

  if (ctx) {
    ctx.registerLink(props.href, props.targetOffset);
  }

  const handlePress = () => {
    const evt: AnchorClickEvent = { preventDefault: noop };
    const info: AnchorLinkInfo = { title: props.title, href: props.href };
    props.onClick?.(evt, info);
    ctx?.onClick(evt, info);
    ctx?.scrollTo(props.href, props.targetOffset);
  };

  const indent = () => (isHorizontal() ? 0 : depth() * token().padding);

  const titleColor = () => {
    if (isActive()) return token().colorPrimary;
    if (hovered()) return token().colorPrimaryHover;
    return token().colorText;
  };

  return (
    <View
      class={cx(
        ctx?.classes().item,
        props.rootClass,
        props.class,
      )}
      style={mergeStyles(
        isHorizontal()
          ? {
              paddingHorizontal: token().paddingSM,
              paddingVertical: token().paddingXXS,
              flexShrink: 0,
            }
          : {
              paddingLeft: token().paddingSM + indent(),
              paddingRight: token().paddingXXS,
              paddingVertical: 3,
            },
        ctx?.styles().item,
        props.style,
      )}
      onLayout={(e) => {
        ctx?.reportLayout(props.href, {
          x: e.bounds.origin.x,
          y: e.bounds.origin.y,
          width: e.bounds.size.width,
          height: e.bounds.size.height,
        });
      }}
    >
      <View
        role="link"
        accessibilityState={{ selected: isActive() }}
        onPress={handlePress}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        class={ctx?.classes().itemTitle}
        style={mergeStyles(
          {
            cursor: "pointer",
            paddingVertical: isHorizontal() ? 2 : 1,
          },
          ctx?.styles().itemTitle,
        )}
      >
        {renderNode(props.title, {
          color: titleColor(),
          fontSize: token().fontSize,
          lineHeight: Math.round(token().fontSize * token().lineHeight),
          fontWeight: isActive() ? 500 : 400,
        })}
      </View>

      <If when={!isHorizontal() && props.children}>
        <AnchorContext.Provider
          value={
            ctx
              ? {
                  ...ctx,
                  depth: depth() + 1,
                }
              : undefined
          }
        >
          <View style={{ marginTop: 2 }}>{props.children}</View>
        </AnchorContext.Provider>
      </If>
    </View>
  );
}

export function Anchor(props: AnchorProps): JSX.Element {
  const { getPrefixCls } = useConfig();
  const { token } = useToken();

  const innerActive = signal<string>(findFirstHref(props.items));
  const registeredLinks = new Map<string, number | undefined>();
  const linkRects = new Map<string, { x: number; y: number; width: number; height: number }>();

  const indicatorPos = createAnimatedValue(0);
  const indicatorSize = signal(0);
  const indicatorVisible = signal(false);
  let hasIndicatorShown = false;

  const prefixCls = () => getPrefixCls("anchor", props.prefixCls);
  const direction = (): AnchorDirection => props.direction ?? "vertical";
  const isHorizontal = () => direction() === "horizontal";

  const activeLink = (): string => {
    const raw = innerActive();
    if (props.getCurrentAnchor) return props.getCurrentAnchor(raw);
    return raw;
  };

  const semantic = () => resolveSemantic(props, props.classes, props.styles);

  const animateIndicatorTo = (href: string) => {
    const rect = linkRects.get(href);
    if (!rect) {
      hasIndicatorShown = false;
      indicatorVisible.set(false);
      return;
    }
    const targetPos = isHorizontal() ? rect.x + token().paddingSM : rect.y + 5;
    const targetSize = isHorizontal()
      ? Math.max(12, rect.width - token().paddingSM * 2)
      : Math.max(12, Math.min(rect.height - 10, 18));

    if (!hasIndicatorShown) {
      hasIndicatorShown = true;
      indicatorPos.set(targetPos);
      indicatorSize.set(targetSize);
      indicatorVisible.set(true);
      return;
    }
    indicatorSize.set(targetSize);
    Animated.timing(indicatorPos, {
      toValue: targetPos,
      duration: 200,
      easing: Easing.bezier(0.215, 0.61, 0.355, 1),
    }).start();
  };

  effect(() => {
    const a = activeLink();
    if (a) animateIndicatorTo(a);
  });

  const setActiveLink = (href: string) => {
    const prev = innerActive();
    innerActive.set(href);
    animateIndicatorTo(href);
    if (prev !== href) {
      props.onChange?.(href);
    }
  };

  const ctxValue: AnchorContextType = {
    prefixCls,
    activeLink,
    direction,
    classes: () => semantic().classes,
    styles: () => semantic().styles,
    registerLink: (link, offset) => {
      registeredLinks.set(link, offset);
      if (!innerActive() && registeredLinks.size === 1) {
        innerActive.set(link);
      }
    },
    unregisterLink: (link) => {
      registeredLinks.delete(link);
    },
    scrollTo: (link) => {
      setActiveLink(link);
    },
    onClick: (e, link) => {
      props.onClick?.(e, link);
    },
    reportLayout: (href, rect) => {
      linkRects.set(href, rect);
      if (href === activeLink()) {
        animateIndicatorTo(href);
      }
    },
    depth: 0,
  };

  const renderItems = (items: AnchorLinkItemProps[]): JSX.Element => (
    <Each of={flattenAnchorItems(items, 0, !isHorizontal())} key={(entry) => String(entry.item.key)}>
      {(entry) => (
        <AnchorLink
          href={entry().item.href}
          target={entry().item.target}
          title={entry().item.title}
          replace={entry().item.replace ?? props.replace}
          targetOffset={entry().item.targetOffset}
          depth={entry().depth}
          class={entry().item.class}
          style={entry().item.style}
        />
      )}
    </Each>
  );

  const showInk = () => props.showInkInFixed !== false || props.affix === false;

  const anchorContent = (
    <AnchorContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class, semantic().classes.root)}
        style={mergeStyles(
          {
            position: "relative",
            flexDirection: isHorizontal() ? "row" : "column",
            paddingLeft: isHorizontal() ? 0 : token().paddingXXS,
            paddingBottom: isHorizontal() ? 2 : 0,
          },
          semantic().styles.root,
          props.style,
        )}
      >
        <View
          style={{
            position: "absolute",
            ...(isHorizontal()
              ? {
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 1,
                }
              : {
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: 2,
                }),
            backgroundColor: token().colorSplit,
            pointerEvents: "none",
          }}
        />
        <If when={showInk() && indicatorVisible()}>
          <View
            class={semantic().classes.indicator}
            style={mergeStyles(
              isHorizontal()
                ? {
                    position: "absolute",
                    backgroundColor: token().colorPrimary,
                    borderRadius: 1,
                    pointerEvents: "none",
                    bottom: 0,
                    left: 0,
                    width: indicatorSize(),
                    height: 2,
                    transform: [{ translateX: indicatorPos }],
                  }
                : {
                    position: "absolute",
                    backgroundColor: token().colorPrimary,
                    borderRadius: 1,
                    pointerEvents: "none",
                    left: 0,
                    top: 0,
                    height: indicatorSize(),
                    width: 2,
                    transform: [{ translateY: indicatorPos }],
                  },
              semantic().styles.indicator,
            )}
          />
        </If>

        <If when={props.items && props.items.length > 0}>
          {() => renderItems(props.items!)}
        </If>
        <If when={!props.items || props.items.length === 0}>
          {() => props.children}
        </If>
      </View>
    </AnchorContext.Provider>
  );

  const shouldAffix = () => props.affix !== false;
  const affixProps = () => (typeof props.affix === "object" && props.affix !== null ? props.affix : {});

  return (
    <View>
      <If when={shouldAffix()} else={anchorContent}>
        {() => (
          <Affix offsetTop={props.offsetTop} {...affixProps()}>
            {anchorContent}
          </Affix>
        )}
      </If>
    </View>
  );
}

export const AnchorWithLink = Object.assign(Anchor, { Link: AnchorLink });
export default AnchorWithLink;
