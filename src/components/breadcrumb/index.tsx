import { context, signal, View } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { Dropdown, type DropdownProps } from "../dropdown";
import { Icon } from "../icon";
import type { ItemType as MenuItemTypeUnion } from "../menu";

export interface BreadcrumbMenuItem {
  key?: string | number;
  title?: JSX.Element;
  label?: JSX.Element;
  path?: string;
  href?: string;
  disabled?: boolean;
  danger?: boolean;
  onClick?: () => void;
}

export interface BreadcrumbMenuProps {
  items?: BreadcrumbMenuItem[];
  selectedKeys?: string[];
  onClick?: (info: { key: string; keyPath: string[] }) => void;
}

export interface BreadcrumbItemType {
  key?: string | number;
  href?: string;
  path?: string;
  title?: JSX.Element;
  menu?: BreadcrumbMenuProps;
  class?: string;
  style?: StyleProp<ViewStyle>;
  dropdownProps?: DropdownProps;
  onClick?: (event?: unknown) => void;
  onPress?: () => void;
}

export interface BreadcrumbSeparatorType {
  type: "separator";
  key?: string | number;
  separator?: JSX.Element;
}

export type ItemType = Partial<BreadcrumbItemType & BreadcrumbSeparatorType>;

export interface BreadcrumbSemanticClassNames {
  root?: string;
  item?: string;
  separator?: string;
}

export interface BreadcrumbSemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  separator?: StyleProp<ViewStyle>;
}

export type BreadcrumbClassNamesType<T extends Record<string, unknown> = Record<string, unknown>> =
  SemanticClassNamesType<BreadcrumbProps<T>, keyof BreadcrumbSemanticClassNames>;
export type BreadcrumbStylesType<T extends Record<string, unknown> = Record<string, unknown>> =
  SemanticStylesType<BreadcrumbProps<T>, keyof BreadcrumbSemanticStyles>;

export interface BreadcrumbItemRenderContext<T extends Record<string, unknown> = Record<string, unknown>> {
  route: ItemType;
  params: T;
  routes: ItemType[];
  paths: string[];
}

export interface BreadcrumbEmits {
  clickItem: (item: ItemType, event?: unknown) => void;
}

export interface BreadcrumbEmitsProps {
  onClickItem?: BreadcrumbEmits["clickItem"];
}

export interface BreadcrumbProps<T extends Record<string, unknown> = Record<string, unknown>>
  extends BreadcrumbEmitsProps {
  prefixCls?: string;
  params?: T;
  separator?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  items?: ItemType[];
  classes?: BreadcrumbClassNamesType<T>;
  styles?: BreadcrumbStylesType<T>;
  dropdownIcon?: JSX.Element;
  itemRender?: (route: ItemType, params: T, routes: ItemType[], paths: string[]) => JSX.Element;
  titleRender?: (params: { item: ItemType; index: number }) => JSX.Element;
  menuLabelRender?: (params: { item: ItemType; index: number; menu: BreadcrumbMenuItem }) => JSX.Element;
  menuExtraRender?: (params: { item: ItemType; index: number; menu: BreadcrumbMenuItem }) => JSX.Element;
  children?: JSX.Element;
}

export interface BreadcrumbItemProps {
  prefixCls?: string;
  separator?: JSX.Element;
  href?: string;
  menu?: BreadcrumbMenuProps;
  dropdownProps?: DropdownProps;
  dropdownIcon?: JSX.Element;
  isLast?: boolean;
  onClick?: (event?: unknown) => void;
  onPress?: () => void;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface BreadcrumbSeparatorProps {
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

interface BreadcrumbContextValue {
  prefixCls: () => string;
  separator: () => JSX.Element;
  dropdownIcon: () => JSX.Element;
  classes: () => BreadcrumbSemanticClassNames;
  styles: () => BreadcrumbSemanticStyles;
}

export const BreadcrumbContext = context<BreadcrumbContextValue | undefined>(undefined);

function replacePathParams(path: string, params: Record<string, unknown>): string {
  return path.replace(/:([a-zA-Z0-9_]+)/g, (_, key: string) => {
    const v = params[key];
    return v !== undefined && v !== null ? String(v) : `:${key}`;
  });
}

export function BreadcrumbSeparator(props: BreadcrumbSeparatorProps): JSX.Element {
  const ctx = BreadcrumbContext();
  const { token } = useToken();

  return (
    <View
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
      {renderNode(props.children ?? ctx?.separator() ?? "/", {
        color: token().colorTextDescription,
        fontSize: token().fontSize,
        lineHeight: Math.round(token().fontSize * token().lineHeight),
      })}
    </View>
  );
}

export function BreadcrumbItem(props: BreadcrumbItemProps): JSX.Element {
  const ctx = BreadcrumbContext();
  const { token } = useToken();
  const hovered = signal(false);

  const isClickable = () => Boolean(props.href || props.onClick || props.onPress || props.menu);

  const textColor = () => {
    if (props.isLast) return token().colorText;
    if (hovered() && isClickable()) return token().colorText;
    return token().colorTextDescription;
  };

  const labelNode = (
    <View
      role={isClickable() ? "link" : undefined}
      onPress={
        props.onClick || props.onPress
          ? () => {
              props.onClick?.();
              props.onPress?.();
            }
          : undefined
      }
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
          paddingVertical: 1,
          borderRadius: token().borderRadiusSM,
          backgroundColor: hovered() && isClickable() ? token().colorBgTextHover : "transparent",
          cursor: isClickable() ? "pointer" : undefined,
        },
        ctx?.styles().item,
        props.style,
      )}
    >
      {renderNode(props.children, {
        color: textColor(),
        fontSize: token().fontSize,
        lineHeight: Math.round(token().fontSize * token().lineHeight),
      })}
      <If when={props.menu && props.menu.items && props.menu.items.length > 0}>
        <View style={{ marginLeft: 2 }}>
          {renderNode(props.dropdownIcon ?? ctx?.dropdownIcon() ?? <Icon name="down" size={12} color={textColor()} />)}
        </View>
      </If>
    </View>
  );

  const renderContent = () => {
    if (props.menu && props.menu.items && props.menu.items.length > 0) {
      const menuItems: MenuItemTypeUnion[] = props.menu.items.map((mi, idx) => ({
        key: mi.key ?? idx,
        label: mi.label ?? mi.title,
        disabled: mi.disabled,
        danger: mi.danger,
        onClick: mi.onClick,
      }));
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
          {labelNode}
        </Dropdown>
      );
    }
    return labelNode;
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {renderContent()}
      <If when={props.separator !== undefined && !props.isLast}>
        <BreadcrumbSeparator>{props.separator}</BreadcrumbSeparator>
      </If>
    </View>
  );
}

function BreadcrumbComponent<T extends Record<string, unknown> = Record<string, unknown>>(
  props: BreadcrumbProps<T>,
): JSX.Element {
  const { getPrefixCls } = useConfig();
  const { token } = useToken();

  const prefixCls = () => getPrefixCls("breadcrumb", props.prefixCls);
  const semantic = () => resolveSemantic(props, props.classes, props.styles);

  const ctxValue: BreadcrumbContextValue = {
    prefixCls,
    separator: () => props.separator ?? "/",
    dropdownIcon: () => props.dropdownIcon ?? <Icon name="down" size={12} color={token().colorTextDescription} />,
    classes: () => semantic().classes,
    styles: () => semantic().styles,
  };

  const renderItems = () => {
    const items = props.items ?? [];
    const params = (props.params ?? {}) as T;
    const paths: string[] = [];

    return items.map((route, index) => {
      if (route.type === "separator") {
        return <BreadcrumbSeparator>{route.separator ?? props.separator ?? "/"}</BreadcrumbSeparator>;
      }

      if (route.path !== undefined) {
        const seg = replacePathParams(route.path, params).replace(/^\//, "");
        if (seg) paths.push(seg);
      }

      const isLast = index === items.length - 1;
      const nextIsSeparator = index + 1 < items.length && items[index + 1]?.type === "separator";

      const titleContent = props.titleRender
        ? props.titleRender({ item: route, index })
        : props.itemRender
          ? props.itemRender(route, params, items, [...paths])
          : route.title;

      const mappedMenu = route.menu?.items
        ? {
            ...route.menu,
            items: route.menu.items.map((m) => ({
              ...m,
              label: props.menuLabelRender
                ? props.menuLabelRender({ item: route, index, menu: m })
                : (m.label ?? m.title),
            })),
          }
        : undefined;

      return (
        <BreadcrumbItem
          href={route.href ?? (paths.length > 0 && route.path !== undefined ? `#/${paths.join("/")}` : undefined)}
          menu={mappedMenu}
          dropdownProps={route.dropdownProps}
          dropdownIcon={props.dropdownIcon}
          isLast={isLast}
          separator={!isLast && !nextIsSeparator ? (props.separator ?? "/") : undefined}
          class={route.class}
          style={route.style}
          onClick={() => {
            route.onClick?.();
            props.onClickItem?.(route);
          }}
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
