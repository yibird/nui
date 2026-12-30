import { cleanup, computed, context, openUrl, signal, View } from "nsh";
import type { JSX } from "nsh";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { motionDuration, TriggerActionContext } from "../_internal";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { Dropdown } from "../dropdown";
import { Down, renderTintedNode } from "../_icons";
import type { ItemType as MenuItemTypeUnion } from "../menu";
import type { BreadcrumbSemanticClassNames, BreadcrumbSemanticStyles, BreadcrumbProps, BreadcrumbItemProps, BreadcrumbSeparatorProps } from "./types";

export type { BreadcrumbMenuItem, BreadcrumbMenuProps, BreadcrumbItemType, BreadcrumbSeparatorType, ItemType, BreadcrumbSemanticClassNames, BreadcrumbSemanticStyles, BreadcrumbClassNamesType, BreadcrumbStylesType, BreadcrumbItemRenderContext, BreadcrumbEmits, BreadcrumbEmitsProps, BreadcrumbProps, BreadcrumbItemProps, BreadcrumbSeparatorProps } from "./types";

interface BreadcrumbContextValue {
  prefixCls: () => string;
  separator: () => JSX.Element;
  dropdownIcon: () => JSX.Element | undefined;
  classes: () => BreadcrumbSemanticClassNames;
  styles: () => BreadcrumbSemanticStyles;
  registerItem?: (id: string) => () => void;
  isLastItem?: (id: string) => boolean;
  registerExplicitSeparator?: () => () => void;
  hasExplicitSeparator?: () => boolean;
}

export const BreadcrumbContext = context<BreadcrumbContextValue | undefined>(undefined);

const PATH_PARAM_RE = /:([a-zA-Z0-9_]+)/g;
const LEADING_SLASH_RE = /^\//;

function replacePathParams(path: string, params: Record<string, unknown>): string {
  return path.replace(PATH_PARAM_RE, (_, key: string) => {
    const v = params[key];
    return v !== undefined && v !== null ? String(v) : `:${key}`;
  });
}

export function BreadcrumbSeparator(props: BreadcrumbSeparatorProps & { _auto?: boolean }): JSX.Element {
  const ctx = BreadcrumbContext();
  const { token } = useToken();

  if (!props._auto && ctx?.registerExplicitSeparator) {
    cleanup(ctx.registerExplicitSeparator());
  }

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      class={cx(ctx?.classes().separator, props.class)}
      style={mergeStyles(
        {
          marginHorizontal: token().marginXS,
          justifyContent: "center",
          alignItems: "center",
        },
        ctx?.styles().separator,
        props.style,
      )}
    >
      {renderTintedNode(props.children ?? ctx?.separator() ?? "/", () => token().colorTextDescription, {
        color: token().colorTextDescription,
        fontSize: token().fontSize,
        lineHeight: Math.round(token().fontSize * token().lineHeight),
      })}
    </View>
  );
}

export function BreadcrumbItem(props: BreadcrumbItemProps & { _isLink?: boolean }): JSX.Element {
  const ctx = BreadcrumbContext();
  const { token } = useToken();
  const hovered = signal(false);

  const itemId = genUid("bc-item");
  if (props.isLast === undefined && ctx?.registerItem) {
    cleanup(ctx.registerItem(itemId));
  }

  const resolvedIsLast = () => (props.isLast !== undefined ? props.isLast : Boolean(ctx?.isLastItem?.(itemId)));
  const isClickable = () => Boolean(props._isLink || props.href || props.onClick || props.onPress || props.menu);
  const hasDirectAction = () => Boolean(props.href || props.onClick || props.onPress);
  const hasMenu = () => Boolean(props.menu && props.menu.items && props.menu.items.length > 0);

  const textColor = () => {
    if (resolvedIsLast()) return token().colorText;
    if (hovered() && isClickable()) return token().colorText;
    return token().colorTextDescription;
  };

  const renderLabelNode = () => {
    const triggerCtx = TriggerActionContext();
    const handleActivate = () => {
      const hadHandler = Boolean(props.onClick || props.onPress);
      props.onClick?.();
      props.onPress?.();
      if (props.href && !(hadHandler && props.href.startsWith("#"))) {
        openUrl(props.href).catch(() => {});
      }
      if (hasMenu()) {
        triggerCtx?.onTriggerPress?.();
      }
    };

    return (
      <View
        role={isClickable() ? "link" : undefined}
        focusable={isClickable() ? true : undefined}
        focusVisibleStyle={
          isClickable()
            ? {
                outlineWidth: 2,
                outlineOffset: 1,
                outlineColor: token().colorPrimaryBorder,
                outlineStyle: "solid",
              }
            : undefined
        }
        onKeyDown={
          hasMenu()
            ? (e) => {
                if (e.key === "ArrowDown") {
                  triggerCtx?.onTriggerPress?.();
                }
              }
            : undefined
        }
        onPress={hasDirectAction() || hasMenu() ? handleActivate : undefined}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        class={cx(
          ctx?.classes().item,
          props.class,
        )}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: isClickable() ? 4 : 0,
            marginHorizontal: isClickable() ? -4 : 0,
            minHeight: Math.round(token().fontSize * token().lineHeight),
            borderRadius: token().borderRadiusSM,
            backgroundColor: hovered() && isClickable() ? token().colorBgTextHover : "transparent",
            cursor: isClickable() ? "pointer" : undefined,
            transitionProperty: "color, background-color",
            transitionDuration: motionDuration(token(), 200),
          },
          ctx?.styles().item,
          props.style,
        )}
      >
        {renderTintedNode(props.children, textColor, {
          color: textColor(),
          fontSize: token().fontSize,
          lineHeight: Math.round(token().fontSize * token().lineHeight),
        })}
        <If when={hasMenu()}>
          {() => renderTintedNode(props.dropdownIcon ?? ctx?.dropdownIcon() ?? <Down size={12} />, textColor)}
        </If>
      </View>
    );
  };

  const renderContent = () => {
    if (hasMenu() && props.menu?.items) {
      const mapItem = (mi: (typeof props.menu.items)[number], idx: number): MenuItemTypeUnion => {
        const raw = mi as unknown as Record<string, unknown>;
        if (raw.type === "divider") {
          return { type: "divider", key: (raw.key as string | number) ?? `div-${idx}`, dashed: Boolean(raw.dashed) };
        }
        if (raw.type === "group" || Array.isArray(raw.children)) {
          return {
            ...(raw as unknown as MenuItemTypeUnion),
            key: mi.key ?? idx,
            label: mi.label ?? mi.title,
            children: Array.isArray(raw.children)
              ? (raw.children as (typeof props.menu.items)[number][]).map((c, ci) => mapItem(c, ci))
              : undefined,
          } as MenuItemTypeUnion;
        }
        return {
          key: mi.key ?? idx,
          label: mi.label ?? mi.title,
          icon: mi.icon,
          extra: mi.extra,
          disabled: mi.disabled,
          danger: mi.danger,
          onClick: () => {
            mi.onClick?.();
            if (mi.href) openUrl(mi.href).catch(() => {});
          },
        };
      };
      const menuItems: MenuItemTypeUnion[] = props.menu.items.map(mapItem);
      return (
        <Dropdown
          placement="bottomLeft"
          {...props.dropdownProps}
          menu={{
            items: menuItems,
            selectedKeys: props.menu.selectedKeys,
            onClick: props.menu.onClick,
            ...props.dropdownProps?.menu,
          }}
        >
          {() => renderLabelNode()}
        </Dropdown>
      );
    }
    return renderLabelNode();
  };

  const effectiveSep = () => {
    if (props.isLast !== undefined) return props.separator;
    if (props.separator === undefined && ctx?.hasExplicitSeparator?.()) return undefined;
    const raw = props.separator !== undefined ? props.separator : ctx?.separator();
    return raw !== null && raw !== false && raw !== "" ? raw : undefined;
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {renderContent()}
      <If when={effectiveSep() !== undefined && !resolvedIsLast()}>
        <BreadcrumbSeparator _auto>{effectiveSep()}</BreadcrumbSeparator>
      </If>
    </View>
  );
}

function BreadcrumbComponent<T extends Record<string, unknown> = Record<string, unknown>>(
  props: BreadcrumbProps<T>,
): JSX.Element {
  const { getPrefixCls } = useConfig();

  const prefixCls = () => getPrefixCls("breadcrumb", props.prefixCls);
  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const registeredItems = signal<string[]>([]);
  const explicitSepCount = signal(0);

  const ctxValue: BreadcrumbContextValue = {
    prefixCls,
    separator: () => (props.separator === undefined ? "/" : props.separator),
    dropdownIcon: () => props.dropdownIcon,
    classes: () => semantic().classes,
    styles: () => semantic().styles,
    registerItem: (id) => {
      registeredItems.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
      return () => {
        registeredItems.update((prev) => prev.filter((item) => item !== id));
      };
    },
    isLastItem: (id) => {
      const list = registeredItems();
      return list.length > 0 && list[list.length - 1] === id;
    },
    registerExplicitSeparator: () => {
      explicitSepCount.update((c) => c + 1);
      return () => {
        explicitSepCount.update((c) => Math.max(0, c - 1));
      };
    },
    hasExplicitSeparator: () => explicitSepCount() > 0,
  };

  const renderItems = () => {
    const items = props.items ?? [];
    const params = (props.params ?? {}) as T;
    const paths: string[] = [];

    return items.map((route, index) => {
      if (route.type === "separator") {
        return <BreadcrumbSeparator>{route.separator ?? props.separator ?? "/"}</BreadcrumbSeparator>;
      }

      const rawPath = route.path;
      const interpolatedPath = rawPath !== undefined ? replacePathParams(rawPath, params) : undefined;
      if (interpolatedPath !== undefined) {
        const seg = interpolatedPath.replace(LEADING_SLASH_RE, "");
        if (seg) paths.push(seg);
      }

      const isLast = index === items.length - 1;
      const nextIsSeparator = index + 1 < items.length && items[index + 1]?.type === "separator";

      const rawTitle = route.title ?? (route as { label?: JSX.Element }).label;
      const interpolatedTitle = typeof rawTitle === "string" ? replacePathParams(rawTitle, params) : rawTitle;
      const interpolatedHref = route.href !== undefined ? replacePathParams(route.href, params) : undefined;
      const synthesizedHref =
        interpolatedHref ??
        (!isLast && rawPath !== undefined
          ? paths.length > 0
            ? `#/${paths.join("/")}`
            : "#/"
          : undefined);

      const resolvedRoute = {
        ...route,
        ...(interpolatedPath !== undefined ? { path: interpolatedPath } : {}),
        ...(interpolatedHref !== undefined ? { href: interpolatedHref } : {}),
        title: interpolatedTitle,
      };

      const titleContent = props.titleRender
        ? props.titleRender({ item: resolvedRoute, index })
        : props.itemRender
          ? props.itemRender(resolvedRoute, params, items, [...paths])
          : interpolatedTitle;

      const mappedMenu = route.menu?.items
        ? {
            ...route.menu,
            items: route.menu.items.map((m) => ({
              ...m,
              label: props.menuLabelRender
                ? props.menuLabelRender({ item: resolvedRoute, index, menu: m })
                : (m.label ?? m.title),
              extra: props.menuExtraRender
                ? props.menuExtraRender({ item: resolvedRoute, index, menu: m })
                : m.extra,
            })),
          }
        : undefined;

      const hasClick = Boolean(route.onClick || (props.onClickItem && !isLast));

      const resolvedSep = props.separator === undefined ? "/" : props.separator;
      return (
        <BreadcrumbItem
          _isLink={Boolean(!isLast && (rawPath !== undefined || route.href !== undefined))}
          href={props.itemRender ? undefined : synthesizedHref}
          menu={mappedMenu}
          dropdownProps={route.dropdownProps}
          dropdownIcon={props.dropdownIcon}
          isLast={isLast}
          separator={!isLast && !nextIsSeparator && resolvedSep !== null && resolvedSep !== false && resolvedSep !== "" ? resolvedSep : undefined}
          class={route.class}
          style={route.style}
          onClick={
            hasClick
              ? () => {
                  route.onClick?.();
                  props.onClickItem?.(resolvedRoute);
                }
              : undefined
          }
          onPress={route.onPress}
        >
          {titleContent}
        </BreadcrumbItem>
      );
    });
  };

  return (
    <BreadcrumbContext.Provider value={ctxValue}>
      <View
        role="navigation"
        class={cx(props.rootClass, props.class, semantic().classes.root)}
        style={mergeStyles(
          {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
          },
          semantic().styles.root,
          props.style,
        )}
      >
        <If when={props.items && props.items.length > 0}>
          {() => renderItems()}
        </If>
        <If when={!props.items || props.items.length === 0}>
          {() => props.children}
        </If>
      </View>
    </BreadcrumbContext.Provider>
  );
}

export const Breadcrumb = Object.assign(BreadcrumbComponent, {
  Item: BreadcrumbItem,
  Separator: BreadcrumbSeparator,
});

export default Breadcrumb;
