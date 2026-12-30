import { computed, effect, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { motionDuration } from "../_internal";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { useLayoutSider } from "../layout";
import {
  collectDescendantKeys,
  MenuContext,
  MenuOverrideContext,
  resolveMenuColors,
  useMenuContext,
  useOverrideContext,
} from "./context";
import { MenuDivider, MenuItem, MenuItemGroup } from "./MenuItem";
import { SubMenu } from "./SubMenu";
import type {
  ItemType,
  MenuClassNamesSchema,
  MenuContextProps,
  MenuDividerType,
  MenuInfo,
  MenuItemGroupType,
  MenuItemType,
  MenuMode,
  MenuProps,
  MenuStylesSchema,
  MenuTheme,
  RenderItem,
  SubMenuType,
} from "./types";

export type { MenuMode, MenuTheme, MenuInfo, SelectInfo, MenuItemType, SubMenuType, MenuItemGroupType, MenuDividerType, ItemType, MenuSemanticClassNames, MenuSemanticStyles, SubMenuSemanticClassNames, SubMenuSemanticStyles, MenuPopupSemanticClassNames, MenuPopupSemanticStyles, MenuClassNamesSchema, MenuStylesSchema, MenuClassNamesType, MenuStylesType, RenderItem, MenuEmits, MenuEmitsProps, MenuProps, MenuItemProps, SubMenuProps, MenuItemGroupProps, MenuDividerProps, OverrideContextProps, MenuContextProps } from "./types";

export { MenuContext, MenuDivider, MenuItem, MenuItemGroup, MenuOverrideContext, SubMenu, useMenuContext, useOverrideContext };

function renderItemList(getItems: () => ItemType[], ctx: MenuContextProps): JSX.Element {
  return (
    <Each
      of={getItems().filter((it): it is NonNullable<ItemType> => it !== null)}
      key={(it, idx) => String((it as { key?: string | number }).key ?? `${it.type ?? "item"}-${idx}`)}
    >
      {(item, idx) => {
        const raw = () => item();
        const type = () => raw().type;
        if (type() === "divider") {
          const d = () => raw() as MenuDividerType;
          return <MenuDivider dashed={d().dashed} class={d().class} style={d().style} />;
        }
        if (type() === "group") {
          const g = () => raw() as MenuItemGroupType;
          const groupTitle = () => {
            const cur = g();
            return ctx.labelRender
              ? ctx.labelRender({
                  ...cur,
                  key: cur.key ?? "",
                  type: "group",
                  title: typeof cur.title === "string" ? cur.title : undefined,
                })
              : (cur.label ?? cur.title);
          };
          return (
            <MenuItemGroup key={g().key} title={groupTitle()} class={g().class} style={g().style}>
              <If when={Boolean(g().children && g().children!.length > 0)}>
                {() => renderItemList(() => (raw() as MenuItemGroupType).children ?? [], ctx)}
              </If>
            </MenuItemGroup>
          );
        }
        if ("children" in raw() && Array.isArray((raw() as SubMenuType).children)) {
          const sm = () => raw() as SubMenuType;
          const smRenderItem = (): RenderItem => {
            const cur = sm();
            return {
              ...cur,
              type: "submenu",
              title: typeof cur.title === "string" ? cur.title : undefined,
            };
          };
          return (
            <SubMenu
              eventKey={sm().key !== undefined ? String(sm().key) : `submenu-${idx()}`}
              title={ctx.labelRender ? ctx.labelRender(smRenderItem()) : (sm().label ?? sm().title)}
              icon={ctx.iconRender ? ctx.iconRender(smRenderItem()) : sm().icon}
              disabled={sm().disabled}
              theme={sm().theme}
              popupClass={sm().popupClass}
              popupStyle={sm().popupStyle}
              popupOffset={sm().popupOffset}
              class={sm().class}
              style={sm().style}
              onTitleClick={(info) => sm().onTitleClick?.(info)}
              descendantKeys={collectDescendantKeys(sm().children)}
            >
              {renderItemList(() => (raw() as SubMenuType).children ?? [], ctx)}
            </SubMenu>
          );
        }
        const mi = () => raw() as MenuItemType;
        return (
          <MenuItem
            eventKey={mi().key !== undefined ? String(mi().key) : `item-${idx()}`}
            title={ctx.labelRender ? ctx.labelRender({ ...mi(), type: "item" }) : (mi().label ?? mi().title)}
            icon={ctx.iconRender ? ctx.iconRender({ ...mi(), type: "item" }) : mi().icon}
            extra={ctx.extraRender ? ctx.extraRender({ ...mi(), type: "item" }) : mi().extra}
            danger={mi().danger}
            disabled={mi().disabled}
            tooltip={mi().tooltip}
            class={mi().class}
            style={mi().style}
            onClick={(info) => mi().onClick?.(info)}
            onPress={(info) => mi().onPress?.(info)}
          />
        );
      }}
    </Each>
  );
}

function MenuComponent(props: MenuProps): JSX.Element {
  const { getPrefixCls, direction } = useConfig();
  const isRtl = () => direction() === "rtl";
  const { token } = useToken();
  const override = MenuOverrideContext();
  const sider = useLayoutSider();

  const [selectedKeys, setSelectedKeys] = useMergedState<string[]>([], {
    value: () => props.selectedKeys,
    defaultValue: () => props.defaultSelectedKeys,
  });

  const [openKeys, setOpenKeys] = useMergedState<string[]>([], {
    value: () => props.openKeys,
    defaultValue: () => props.defaultOpenKeys,
    onChange: (next) => props.onOpenChange?.(next),
  });
  const selectedKeySet = computed<Set<string>>(() => new Set(selectedKeys()));
  const openKeySet = computed<Set<string>>(() => new Set(openKeys()));

  const prefixCls = () => getPrefixCls("menu", override?.prefixCls ?? props.prefixCls);
  const mode = (): MenuMode => override?.mode ?? props.mode ?? "vertical";
  const theme = (): MenuTheme => props.theme ?? "light";
  const inlineCollapsed = () => Boolean(props.inlineCollapsed ?? props.siderCollapsed ?? sider?.siderCollapsed());
  const inlineIndent = () => props.inlineIndent ?? 24;
  const selectable = () => (override?.selectable !== undefined ? override.selectable : (props.selectable ?? true));
  const multiple = () => Boolean(props.multiple);
  const triggerSubMenuAction = () => props.triggerSubMenuAction ?? "hover";

  const resolvedClasses = computed<MenuClassNamesSchema>(() =>
    typeof props.classes === "function" ? props.classes({ props }) : (props.classes ?? {}),
  );
  const resolvedStyles = computed<MenuStylesSchema>(() =>
    typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {}),
  );

  const isDropdown = override?.popupMode === "dropdown";
  const colors = computed(() => resolveMenuColors(theme(), token(), isDropdown));

  const handleItemClick = (info: MenuInfo) => {
    props.onClick?.(info);
    override?.onClick?.();
    if (selectable()) {
      const cur = selectedKeys();
      const exists = selectedKeySet().has(info.key);
      if (multiple()) {
        if (exists) {
          const next = cur.filter((k) => k !== info.key);
          setSelectedKeys(next);
          props.onDeselect?.({ ...info, selectedKeys: next });
        } else {
          const next = [...cur, info.key];
          setSelectedKeys(next);
          props.onSelect?.({ ...info, selectedKeys: next });
        }
      } else {
        const next = [info.key];
        setSelectedKeys(next);
        if (!exists) {
          props.onSelect?.({ ...info, selectedKeys: next });
        }
      }
    }
  };

  const handleSubMenuToggle = (key: string, open: boolean) => {
    const cur = openKeys();
    const exists = openKeySet().has(key);
    if (open && !exists) {
      setOpenKeys([...cur, key]);
    } else if (!open && exists) {
      setOpenKeys(cur.filter((k) => k !== key));
    }
  };

  let menuRef: ViewRef | null = null;
  let lastCollapsed = inlineCollapsed();

  const animateInlineLayout = (duration?: number) => {
    if (token().motion === false) return;
    menuRef?.animateLayout({
      type: "bezier",
      bezier: [0.645, 0.045, 0.355, 1],
      duration: duration ?? motionDuration(token(), 200),
    });
  };

  const ctxValue: MenuContextProps = {
    prefixCls,
    mode,
    theme,
    inlineCollapsed,
    inlineIndent,
    selectedKeys,
    selectedKeySet,
    openKeys,
    openKeySet,
    isControlledOpen: () => props.openKeys !== undefined,
    colors,
    selectable,
    multiple,
    triggerSubMenuAction,
    subMenuOpenDelay: () => props.subMenuOpenDelay ?? 0,
    subMenuCloseDelay: () => props.subMenuCloseDelay ?? 0.1,
    expandIcon: () => override?.expandIcon ?? props.expandIcon,
    popupRender: props.popupRender,
    level: 1,
    keyPath: [],
    inPopup: false,
    inGroup: false,
    isDropdown,
    classes: resolvedClasses,
    styles: resolvedStyles,
    onItemClick: handleItemClick,
    onSubMenuToggle: handleSubMenuToggle,
    animateInlineLayout,
    closeAllPopups: () => setOpenKeys([]),
    labelRender: props.labelRender,
    extraRender: props.extraRender,
    iconRender: props.iconRender,
    itemIcon: props.itemIcon,
    subMenuSelectedKeys: (keys) => {
      const set = selectedKeySet();
      return keys.some((k) => set.has(k));
    },
  };

  const isHorizontal = () => mode() === "horizontal";

  effect(() => {
    const collapsed = inlineCollapsed();
    if (collapsed !== lastCollapsed) {
      lastCollapsed = collapsed;
      if (token().motion !== false) {
        menuRef?.animateLayout({ type: "bezier", bezier: [0.2, 0, 0, 1], duration: motionDuration(token(), 200) });
      }
    }
  });

  return (
    <MenuContext.Provider value={ctxValue}>
      <View
        ref={(r) => {
          menuRef = r;
        }}
        role="menu"
        class={cx(override?.rootClass, props.rootClass, props.class, resolvedClasses().root)}
        style={mergeStyles(
          isHorizontal()
            ? {
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: colors().bg,
                borderBottomWidth: theme() === "dark" ? 0 : 1,
                borderColor: token().colorSplit,
              }
            : {
                flexDirection: "column",
                backgroundColor: colors().bg,
                width: inlineCollapsed() && !sider?.inSider ? 80 : undefined,
                paddingVertical: isDropdown ? 0 : 4,
                borderRightWidth: !override && theme() !== "dark" && !isRtl() ? 1 : 0,
                borderLeftWidth: !override && theme() !== "dark" && isRtl() ? 1 : 0,
                borderColor: token().colorSplit,
                transitionProperty: "background-color, border-color",
                transitionDuration: motionDuration(token(), 300),
                transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)",
              },
          resolvedStyles().root,
          props.style,
        )}
      >
        <If when={props.items && props.items.length > 0}>
          {() => renderItemList(() => props.items ?? [], ctxValue)}
        </If>
        <If when={!props.items || props.items.length === 0}>
          {() => props.children}
        </If>
      </View>
    </MenuContext.Provider>
  );
}

export const Menu = Object.assign(MenuComponent, {
  Item: MenuItem,
  SubMenu,
  ItemGroup: MenuItemGroup,
  Divider: MenuDivider,
});

export default Menu;
