import { Animated, batch, cleanup, computed, context, createAnimatedValue, effect, signal, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { EASE_OUT } from "../_constant/motion";
import { motionDuration } from "../_internal";
import { isObject } from "../_utils/is";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { Affix } from "../affix";
import { renderTintedNode } from "../_icons";
import { useConfig } from "../config-provider";
import type { AnchorDirection, AnchorClickEvent, AnchorLinkInfo, AnchorLinkProps, AnchorLinkItemProps, AnchorProps, AnchorContextType } from "./types";

export type { AnchorDirection, AnchorContainer, AnchorClickEvent, AnchorLinkInfo, AnchorLinkBaseProps, AnchorLinkEmits, AnchorLinkEmitsProps, AnchorLinkProps, AnchorLinkItemProps, AnchorSemanticClassNames, AnchorSemanticStyles, AnchorClassNamesType, AnchorStylesType, AnchorEmits, AnchorEmitsProps, AnchorProps, AntAnchor, AnchorContextType } from "./types";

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
  const cfg = useConfig();
  const { token } = useToken();
  const hovered = signal(false);
  const isRtl = () => cfg.direction() === "rtl";

  const isHorizontal = () => (ctx?.direction() ?? "vertical") === "horizontal";
  const isActive = () => {
    const active = ctx?.activeLink() ?? "";
    return active !== "" && active === props.href;
  };
  const depth = () => props.depth ?? ctx?.depth ?? 0;

  if (ctx) {
    ctx.registerLink(props.href, props.targetOffset);
    cleanup(() => ctx.unregisterLink(props.href));
  }

  const handlePress = () => {
    let prevented = false;
    const evt: AnchorClickEvent = {
      preventDefault: () => {
        prevented = true;
      },
    };
    const info: AnchorLinkInfo = { title: props.title, href: props.href };
    props.onClick?.(evt, info);
    ctx?.onClick(evt, info);
    if (!prevented) {
      ctx?.scrollTo(props.href, props.targetOffset);
    }
  };

  const indent = () => (isHorizontal() ? 0 : depth() * token().padding);

  const titleColor = () => {
    if (isActive()) return token().colorPrimary;
    if (hovered()) return token().colorPrimaryHover;
    return token().colorText;
  };

  const ownRect = signal<{ x: number; y: number; width: number; height: number } | null>(null);
  const childrenOffsetY = signal(0);

  effect(() => {
    const r = ownRect();
    const pY = ctx?.parentY?.() ?? 0;
    if (r) {
      ctx?.reportLayout(props.href, {
        x: r.x,
        y: pY + r.y,
        width: r.width,
        height: r.height,
      });
    }
  });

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
          : isRtl()
            ? {
                paddingLeft: 0,
                paddingRight: 16 + indent(),
                paddingVertical: depth() > 0 ? 2 : 4,
              }
            : {
                paddingLeft: 16 + indent(),
                paddingRight: 0,
                paddingVertical: depth() > 0 ? 2 : 4,
              },
        ctx?.styles().item,
        props.style,
      )}
      onLayout={(e) => {
        ownRect.set({
          x: e.bounds.origin.x,
          y: e.bounds.origin.y,
          width: e.bounds.size.width,
          height: e.bounds.size.height,
        });
      }}
    >
      <View
        role="link"
        focusable
        focusVisibleStyle={{
          outlineWidth: 2,
          outlineOffset: 1,
          outlineColor: token().colorPrimaryBorder,
          outlineStyle: "solid",
        }}
        accessibilityState={{ selected: isActive() }}
        onPress={handlePress}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        class={ctx?.classes().itemTitle}
        style={mergeStyles(
          {
            cursor: "pointer",
            paddingVertical: isHorizontal() ? 2 : 1,
            borderRadius: token().borderRadiusXS,
          },
          ctx?.styles().itemTitle,
        )}
      >
        {renderTintedNode(props.title, titleColor, {
          color: titleColor(),
          fontSize: token().fontSize,
          lineHeight: Math.round(token().fontSize * token().lineHeight),
          fontWeight: "400",
          transitionProperty: "color",
          transitionDuration: motionDuration(token(), 300),
        })}
      </View>

      <If when={!isHorizontal() && props.children}>
        <AnchorContext.Provider
          value={
            ctx
              ? {
                  ...ctx,
                  depth: depth() + 1,
                  parentY: () => (ctx.parentY?.() ?? 0) + (ownRect()?.y ?? 0) + childrenOffsetY(),
                }
              : undefined
          }
        >
          <View
            style={{ marginTop: 2 }}
            onLayout={(e) => {
              childrenOffsetY.set(e.bounds.origin.y);
            }}
          >
            {props.children}
          </View>
        </AnchorContext.Provider>
      </If>
    </View>
  );
}

export function Anchor(props: AnchorProps): JSX.Element {
  const cfg = useConfig();
  const { getPrefixCls } = cfg;
  const { token } = useToken();
  const isRtl = () => cfg.direction() === "rtl";

  const innerActive = signal<string>(findFirstHref(props.items));
  const registeredLinks = new Map<string, number | undefined>();
  const linkRects = new Map<string, { x: number; y: number; width: number; height: number }>();

  const indicatorPos = createAnimatedValue(0);
  const indicatorSize = signal(0);
  const indicatorVisible = signal(false);
  let hasIndicatorShown = false;
  let lastTargetPos: number | undefined;
  let activeIndicatorAnim: { stop: () => void } | null = null;
  let indicatorRef: ViewRef | null = null;

  cleanup(() => {
    activeIndicatorAnim?.stop();
    activeIndicatorAnim = null;
    registeredLinks.clear();
    linkRects.clear();
  });

  const prefixCls = () => getPrefixCls("anchor", props.prefixCls);
  const direction = (): AnchorDirection => props.direction ?? "vertical";
  const isHorizontal = () => direction() === "horizontal";

  const activeLink = (): string => {
    const raw = innerActive();
    if (props.getCurrentAnchor) return props.getCurrentAnchor(raw);
    return raw;
  };

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));

  const animateIndicatorTo = (href: string) => {
    const rect = linkRects.get(href);
    if (!rect) {
      hasIndicatorShown = false;
      lastTargetPos = undefined;
      activeIndicatorAnim?.stop();
      activeIndicatorAnim = null;
      indicatorVisible.set(false);
      return;
    }
    const targetPos = isHorizontal() ? rect.x + token().paddingSM : rect.y + 5;
    const targetSize = isHorizontal()
      ? Math.max(12, rect.width - token().paddingSM * 2)
      : Math.max(12, Math.min(rect.height - 10, 18));

    if (!hasIndicatorShown || token().motion === false) {
      hasIndicatorShown = true;
      lastTargetPos = targetPos;
      batch(() => {
        indicatorPos.set(targetPos);
        indicatorSize.set(targetSize);
        indicatorVisible.set(true);
      });
      return;
    }
    if (indicatorSize() !== targetSize) {
      indicatorRef?.animateLayout({ type: "bezier", bezier: [0.215, 0.61, 0.355, 1], duration: 300 });
      indicatorSize.set(targetSize);
    }
    if (lastTargetPos !== undefined && Math.abs(lastTargetPos - targetPos) <= 0.5) return;
    lastTargetPos = targetPos;
    activeIndicatorAnim?.stop();
    const anim = Animated.timing(indicatorPos, {
      toValue: targetPos,
      duration: 300,
      easing: EASE_OUT,
    });
    activeIndicatorAnim = anim;
    anim.start();
  };

  effect(() => {
    const a = activeLink();
    if (a) animateIndicatorTo(a);
  });

  const setActiveLink = (href: string) => {
    const prevActive = activeLink();
    innerActive.set(href);
    const nextActive = activeLink();
    animateIndicatorTo(nextActive);
    if (prevActive !== nextActive) {
      props.onChange?.(nextActive);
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
      linkRects.delete(link);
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

  const shouldAffix = () => props.affix !== false;
  const showInk = () => isHorizontal() || shouldAffix() || Boolean(props.showInkInFixed);

  const anchorContent = (
    <AnchorContext.Provider value={ctxValue}>
      <View
        class={cx(props.rootClass, props.class, semantic().classes.root)}
        style={mergeStyles(
          {
            position: "relative",
            flexDirection: isHorizontal() ? "row" : "column",
            paddingLeft: isHorizontal() || isRtl() ? 0 : token().paddingXXS,
            paddingRight: !isHorizontal() && isRtl() ? token().paddingXXS : 0,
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
                  ...(isRtl() ? { right: 0 } : { left: 0 }),
                  width: 2,
                }),
            backgroundColor: token().colorSplit,
            pointerEvents: "none",
          }}
        />
        <If when={showInk() && indicatorVisible()}>
          <View
            ref={(r) => {
              indicatorRef = r;
            }}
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
                    ...(isRtl() ? { right: 0 } : { left: 0 }),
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

  const affixProps = () => (isObject(props.affix) ? props.affix : {});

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
