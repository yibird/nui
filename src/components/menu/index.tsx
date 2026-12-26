import { context, signal, View } from "nsh";
import type { AccessibilityRole, JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { PopupOverlay, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { mergeStyles, cx } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig } from "../config-provider";
import { Icon, IconColorContext } from "../icon";
import { useLayoutSider } from "../layout";

export type MenuMode = "vertical" | "horizontal" | "inline";
export type MenuTheme = "light" | "dark";

export interface MenuInfo {
  key: string;
  keyPath: string[];
  domEvent?: unknown;
  item?: ItemType;
}

export interface SelectInfo extends MenuInfo {
  selectedKeys: string[];
}

export interface MenuItemType {
  key: string | number;
  label?: JSX.Element;
  title?: string;
  icon?: JSX.Element;
  extra?: JSX.Element;
  disabled?: boolean;
  danger?: boolean;
  type?: "item";
  class?: string;
  style?: StyleProp<ViewStyle>;
  onClick?: (info: MenuInfo) => void;
  onPress?: (info: MenuInfo) => void;
  [key: string]: unknown;
}

export interface SubMenuType {
  key: string | number;
  label?: JSX.Element;
  title?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  theme?: MenuTheme;
  popupClass?: string;
  popupStyle?: StyleProp<ViewStyle>;
  popupOffset?: [number, number];
  children: ItemType[];
  type?: "submenu";
  class?: string;
  style?: StyleProp<ViewStyle>;
  onTitleClick?: (info: { key: string; domEvent?: unknown }) => void;
  [key: string]: unknown;
}

export interface MenuItemGroupType {
  type: "group";
  key?: string | number;
  label?: JSX.Element;
  title?: JSX.Element;
  children?: ItemType[];
  class?: string;
  style?: StyleProp<ViewStyle>;
  [key: string]: unknown;
}

export interface MenuDividerType {
  type: "divider";
  key?: string | number;
  dashed?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export type ItemType = MenuItemType | SubMenuType | MenuItemGroupType | MenuDividerType | null;

export interface MenuSemanticClassNames {
  root?: string;
  itemTitle?: string;
  list?: string;
  item?: string;
  itemIcon?: string;
  itemContent?: string;
}

export interface MenuSemanticStyles {
  root?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  list?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  itemIcon?: StyleProp<ViewStyle>;
  itemContent?: StyleProp<ViewStyle>;
}

export interface SubMenuSemanticClassNames {
  item?: string;
  itemTitle?: string;
  list?: string;
  itemContent?: string;
  itemIcon?: string;
}

export interface SubMenuSemanticStyles {
  item?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  list?: StyleProp<ViewStyle>;
  itemContent?: StyleProp<ViewStyle>;
  itemIcon?: StyleProp<ViewStyle>;
}

export interface MenuPopupSemanticClassNames {
  root?: string;
}

export interface MenuPopupSemanticStyles {
  root?: StyleProp<ViewStyle>;
}

export type MenuClassNamesSchema = MenuSemanticClassNames & {
  popup?: MenuPopupSemanticClassNames | string;
  subMenu?: SubMenuSemanticClassNames;
};

export type MenuStylesSchema = MenuSemanticStyles & {
  popup?: MenuPopupSemanticStyles | StyleProp<ViewStyle>;
  subMenu?: SubMenuSemanticStyles;
};

export type MenuClassNamesType = MenuClassNamesSchema | ((info: { props: MenuProps }) => MenuClassNamesSchema);
export type MenuStylesType = MenuStylesSchema | ((info: { props: MenuProps }) => MenuStylesSchema);

export interface RenderItem {
  key: string | number;
  label?: JSX.Element;
  disabled?: boolean;
  danger?: boolean;
  type?: "item" | "submenu" | "group" | "divider";
  theme?: MenuTheme;
  title?: string;
  [key: string]: unknown;
}

export interface MenuEmits {
  click: (info: MenuInfo) => void;
  select: (info: SelectInfo) => void;
  deselect: (info: SelectInfo) => void;
  openChange: (openKeys: string[]) => void;
}

export interface MenuEmitsProps {
  onClick?: MenuEmits["click"];
  onSelect?: MenuEmits["select"];
  onDeselect?: MenuEmits["deselect"];
  onOpenChange?: MenuEmits["openChange"];
}

export interface MenuProps extends MenuEmitsProps {
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  items?: ItemType[];
  mode?: MenuMode;
  theme?: MenuTheme;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  openKeys?: string[];
  defaultOpenKeys?: string[];
  inlineCollapsed?: boolean;
  inlineIndent?: number;
  multiple?: boolean;
  selectable?: boolean;
  triggerSubMenuAction?: "hover" | "click";
  expandIcon?: JSX.Element | ((info: { isOpen?: boolean; isSubMenu?: boolean; disabled?: boolean }) => JSX.Element);
  overflowedIndicator?: JSX.Element;
  siderCollapsed?: boolean;
  labelRender?: (item: RenderItem) => JSX.Element;
  extraRender?: (item: RenderItem) => JSX.Element;
  iconRender?: (item: RenderItem) => JSX.Element;
  itemIcon?: (info: { isSelected?: boolean; isOpen?: boolean; isSubMenu?: boolean; disabled?: boolean }) => JSX.Element;
  classes?: MenuClassNamesType;
  styles?: MenuStylesType;
  children?: JSX.Element;
}

export interface MenuItemProps {
  key?: string | number;
  eventKey?: string;
  title?: JSX.Element;
  icon?: JSX.Element;
  extra?: JSX.Element;
  danger?: boolean;
  disabled?: boolean;
  role?: AccessibilityRole;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onClick?: (info: MenuInfo) => void;
  onPress?: (info: MenuInfo) => void;
  onMouseEnter?: (info: { key: string; domEvent?: unknown }) => void;
  onMouseLeave?: (info: { key: string; domEvent?: unknown }) => void;
  children?: JSX.Element;
}

export interface SubMenuProps {
  key?: string | number;
  eventKey?: string;
  title?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  theme?: MenuTheme;
  popupClass?: string;
  popupStyle?: StyleProp<ViewStyle>;
  popupOffset?: [number, number];
  class?: string;
  style?: StyleProp<ViewStyle>;
  onTitleClick?: (info: { key: string; domEvent?: unknown }) => void;
  children?: JSX.Element;
}

export interface MenuItemGroupProps {
  key?: string | number;
  title?: JSX.Element;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface MenuDividerProps {
  prefixCls?: string;
  dashed?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export interface OverrideContextProps {
  prefixCls?: string;
  expandIcon?: JSX.Element;
  mode?: MenuMode;
  selectable?: boolean;
  onClick?: () => void;
  rootClass?: string;
}

export const MenuOverrideContext = context<OverrideContextProps | null>(null);

export function useOverrideContext(): OverrideContextProps | null {
  return MenuOverrideContext();
}

export interface MenuContextProps {
  prefixCls: () => string;
  mode: () => MenuMode;
  theme: () => MenuTheme;
  inlineCollapsed: () => boolean;
  inlineIndent: () => number;
  selectedKeys: () => string[];
  openKeys: () => string[];
  selectable: () => boolean;
  multiple: () => boolean;
  triggerSubMenuAction: () => "hover" | "click";
  expandIcon: () => MenuProps["expandIcon"];
  level: number;
  keyPath: string[];
  inPopup: boolean;
  classes: () => MenuClassNamesSchema;
  styles: () => MenuStylesSchema;
  onItemClick: (info: MenuInfo) => void;
  onSubMenuToggle: (key: string, open: boolean) => void;
  closeAllPopups: () => void;
  labelRender?: (item: RenderItem) => JSX.Element;
  extraRender?: (item: RenderItem) => JSX.Element;
  iconRender?: (item: RenderItem) => JSX.Element;
  itemIcon?: MenuProps["itemIcon"];
  subMenuSelectedKeys: (keys: string[]) => boolean;
}

export const MenuContext = context<MenuContextProps | undefined>(undefined);

export function useMenuContext(): MenuContextProps | undefined {
  return MenuContext();
}

function getPopupClassName(classes: MenuClassNamesSchema): string | undefined {
  const p = classes.popup;
  if (!p) return undefined;
  return typeof p === "string" ? p : p.root;
}

function getPopupStyle(styles: MenuStylesSchema): StyleProp<ViewStyle> | undefined {
  const p = styles.popup;
  if (!p) return undefined;
  if (typeof p === "object" && !Array.isArray(p) && "root" in p) {
    return (p as MenuPopupSemanticStyles).root;
  }
  return p as StyleProp<ViewStyle>;
}

function collectDescendantKeys(items?: ItemType[]): string[] {
  const out: string[] = [];
  if (!items) return out;
  for (const item of items) {
    if (!item) continue;
    if ("children" in item && Array.isArray(item.children)) {
      if (item.key !== undefined) out.push(String(item.key));
      out.push(...collectDescendantKeys(item.children));
    } else if (item.key !== undefined && item.type !== "divider") {
      out.push(String(item.key));
    }
  }
  return out;
}

function resolveMenuColors(theme: MenuTheme, token: ReturnType<ReturnType<typeof useToken>["token"]>) {
  if (theme === "dark") {
    return {
      bg: "#001529",
      subBg: "#000c17",
      popupBg: "#001529",
      text: "rgba(255, 255, 255, 0.65)",
      textActive: "#ffffff",
      textSelected: "#ffffff",
      selectedBg: token.colorPrimary,
      hoverBg: "rgba(255, 255, 255, 0.08)",
      groupText: "rgba(255, 255, 255, 0.45)",
      divider: "rgba(255, 255, 255, 0.12)",
      disabledText: "rgba(255, 255, 255, 0.25)",
      dangerText: token.colorError,
      dangerHoverBg: "rgba(255, 77, 79, 0.16)",
      dangerSelectedBg: token.colorError,
    };
  }
  return {
    bg: token.colorBgContainer,
    subBg: token.colorFillQuaternary,
    popupBg: token.colorBgElevated,
    text: token.colorText,
    textActive: token.colorText,
    textSelected: token.colorPrimary,
    selectedBg: token.controlItemBgActive,
    hoverBg: token.controlItemBgHover,
    groupText: token.colorTextDescription,
    divider: token.colorSplit,
    disabledText: token.colorTextDisabled,
    dangerText: token.colorError,
    dangerHoverBg: token.colorErrorBg,
    dangerSelectedBg: token.colorErrorBg,
  };
}

let autoKeySeq = 0;
function makeAutoKey(prefix: string): string {
  autoKeySeq += 1;
  return `${prefix}-${autoKeySeq}`;
}

export function MenuDivider(props: MenuDividerProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const colors = () => resolveMenuColors(ctx?.theme() ?? "light", token());

  return (
    <View
      class={props.class}
      style={mergeStyles(
        {
          height: 0,
          borderTopWidth: 1,
          borderStyle: props.dashed ? "dashed" : "solid",
          borderColor: colors().divider,
          marginVertical: token().marginXXS,
        },
        props.style,
      )}
    />
  );
}

export function MenuItemGroup(props: MenuItemGroupProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const colors = () => resolveMenuColors(ctx?.theme() ?? "light", token());
  const collapsedTop = () => Boolean(ctx && ctx.inlineCollapsed() && ctx.level === 1 && !ctx.inPopup);

  return (
    <View
      class={props.class}
      style={props.style}
    >
      <If when={!collapsedTop() && props.title !== undefined}>
        <View
          style={{
            paddingVertical: token().paddingXS,
            paddingLeft: (ctx?.mode() === "inline" && !ctx.inPopup ? (ctx?.level ?? 1) * (ctx?.inlineIndent() ?? 24) - 8 : token().paddingSM),
            paddingRight: token().paddingSM,
          }}
        >
          {renderNode(props.title, {
            color: colors().groupText,
            fontSize: token().fontSizeSM,
            lineHeight: Math.round(token().fontSizeSM * token().lineHeightSM),
          })}
        </View>
      </If>
      <View>{props.children}</View>
    </View>
  );
}

export function MenuItem(props: MenuItemProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const hovered = signal(false);
  const itemKey = String(props.eventKey ?? props.key ?? makeAutoKey("menu-item"));

  const mode = () => ctx?.mode() ?? "vertical";
  const theme = () => ctx?.theme() ?? "light";
  const colors = () => resolveMenuColors(theme(), token());
  const level = ctx?.level ?? 1;
  const inPopup = ctx?.inPopup ?? false;
  const isHorizontalTop = () => mode() === "horizontal" && !inPopup;
  const isCollapsedTop = () => Boolean(ctx?.inlineCollapsed() && level === 1 && !inPopup);
  const isSelected = () => Boolean(ctx?.selectedKeys().includes(itemKey));

  const keyPath = () => [itemKey, ...(ctx?.keyPath ?? [])];

  const handlePress = () => {
    if (props.disabled) return;
    const info: MenuInfo = { key: itemKey, keyPath: keyPath() };
    props.onClick?.(info);
    props.onPress?.(info);
    ctx?.onItemClick(info);
  };

  const textColor = () => {
    const c = colors();
    if (props.disabled) return c.disabledText;
    if (props.danger) {
      return isHorizontalTop() && theme() === "dark" && isSelected() ? "#ffffff" : c.dangerText;
    }
    if (isSelected()) return c.textSelected;
    if (hovered()) return c.textActive;
    return c.text;
  };

  const bgColor = () => {
    const c = colors();
    if (isHorizontalTop()) {
      if (props.disabled) return "transparent";
      if (theme() === "dark") {
        if (isSelected()) return props.danger ? token().colorError : token().colorPrimary;
        if (hovered()) return "rgba(255,255,255,0.08)";
        return "transparent";
      }
      return "transparent";
    }
    if (props.disabled) return "transparent";
    if (isSelected()) {
      return props.danger ? c.dangerSelectedBg : c.selectedBg;
    }
    if (hovered()) {
      return props.danger ? c.dangerHoverBg : c.hoverBg;
    }
    return "transparent";
  };

  const paddingLeft = () => {
    if (isHorizontalTop()) return token().padding;
    if (isCollapsedTop()) return 0;
    if (mode() === "inline" && !inPopup) return level * (ctx?.inlineIndent() ?? 24) - 8;
    return token().paddingSM;
  };

  const labelContent = () => props.children ?? props.title;

  return (
    <View
      role={props.role ?? "menuitem"}
      disabled={props.disabled}
      accessibilityState={{ selected: isSelected(), disabled: props.disabled }}
      onPress={handlePress}
      onMouseEnter={() => {
        if (props.disabled) return;
        hovered.set(true);
        props.onMouseEnter?.({ key: itemKey });
      }}
      onMouseLeave={() => {
        hovered.set(false);
        props.onMouseLeave?.({ key: itemKey });
      }}
      class={cx(
        ctx?.classes().item,
        props.class,
      )}
      style={mergeStyles(
        isHorizontalTop()
          ? {
              flexDirection: "row",
              alignItems: "center",
              height: 46,
              paddingHorizontal: token().padding,
              gap: token().marginXS,
              marginBottom: theme() === "dark" ? 0 : -1,
              borderBottomWidth: theme() === "dark" ? 0 : 2,
              borderColor:
                theme() === "dark"
                  ? "transparent"
                  : isSelected() || hovered()
                    ? (props.danger ? token().colorError : token().colorPrimary)
                    : "transparent",
              backgroundColor: bgColor(),
              cursor: props.disabled ? "not-allowed" : "pointer",
            }
          : {
              flexDirection: "row",
              alignItems: "center",
              justifyContent: isCollapsedTop() ? "center" : "flex-start",
              minHeight: 40,
              marginHorizontal: inPopup ? 4 : 4,
              marginVertical: 2,
              paddingLeft: paddingLeft(),
              paddingRight: isCollapsedTop() ? 0 : token().paddingSM,
              borderRadius: token().borderRadiusLG,
              gap: isCollapsedTop() ? 0 : token().marginXS,
              backgroundColor: bgColor(),
              cursor: props.disabled ? "not-allowed" : "pointer",
            },
        ctx?.styles().item,
        props.style,
      )}
    >
      <If when={props.icon !== undefined}>
        <IconColorContext.Provider value={() => textColor()}>
          <View
            class={ctx?.classes().itemIcon}
            style={mergeStyles({ flexShrink: 0 }, ctx?.styles().itemIcon)}
          >
            {renderNode(props.icon, { color: textColor(), fontSize: 16 })}
          </View>
        </IconColorContext.Provider>
      </If>

      <If when={!isCollapsedTop()}>
        <IconColorContext.Provider value={() => textColor()}>
          <View
            class={ctx?.classes().itemContent}
            style={mergeStyles(
              {
                flex: isHorizontalTop() ? undefined : 1,
                minWidth: 0,
              },
              ctx?.styles().itemContent,
            )}
          >
            {renderNode(labelContent(), {
              color: textColor(),
              fontSize: token().fontSize,
              lineHeight: Math.round(token().fontSize * token().lineHeight),
              fontWeight: isSelected() && isHorizontalTop() ? 500 : 400,
              numberOfLines: 1,
            })}
          </View>
        </IconColorContext.Provider>
      </If>

      <If when={!isCollapsedTop() && props.extra !== undefined}>
        <View style={{ flexShrink: 0, marginLeft: token().marginXS }}>
          {renderNode(props.extra, {
            color: colors().groupText,
            fontSize: token().fontSizeSM,
          })}
        </View>
      </If>

      <If when={!isCollapsedTop() && ctx?.itemIcon}>
        {() => ctx!.itemIcon!({ isSelected: isSelected(), isSubMenu: false, disabled: props.disabled })}
      </If>
    </View>
  );
}

interface SubMenuInternalProps extends SubMenuProps {
  descendantKeys?: string[];
}

export function SubMenu(props: SubMenuInternalProps): JSX.Element {
  const ctx = MenuContext();
  const { token } = useToken();
  const hovered = signal(false);
  const popupOpenLocal = signal(false);
  let anchorRef: ViewRef | null = null;
  let leaveTimer: ReturnType<typeof setTimeout> | null = null;

  const subKey = String(props.eventKey ?? props.key ?? makeAutoKey("submenu"));
  const mode = () => ctx?.mode() ?? "vertical";
  const theme = () => props.theme ?? ctx?.theme() ?? "light";
  const colors = () => resolveMenuColors(theme(), token());
  const level = ctx?.level ?? 1;
  const inPopup = ctx?.inPopup ?? false;
  const isInline = () => mode() === "inline" && !ctx?.inlineCollapsed() && !inPopup;
  const isHorizontalTop = () => mode() === "horizontal" && !inPopup;
  const isCollapsedTop = () => Boolean(ctx?.inlineCollapsed() && level === 1 && !inPopup);
  const useClick = () => isInline() || (ctx?.triggerSubMenuAction() ?? "hover") === "click";

  const isOpen = () => {
    if (isInline()) return Boolean(ctx?.openKeys().includes(subKey));
    return popupOpenLocal() || Boolean(ctx?.openKeys().includes(subKey) && !inPopup && !isCollapsedTop());
  };

  const hasSelectedChild = () => {
    if (props.descendantKeys && props.descendantKeys.length > 0) {
      return Boolean(ctx?.subMenuSelectedKeys(props.descendantKeys));
    }
    return false;
  };

  const clearTimer = () => {
    if (leaveTimer !== null) {
      clearTimeout(leaveTimer);
      leaveTimer = null;
    }
  };

  const openPopup = () => {
    clearTimer();
    popupOpenLocal.set(true);
    if (!ctx?.openKeys().includes(subKey)) {
      ctx?.onSubMenuToggle(subKey, true);
    }
  };

  const closePopup = () => {
    clearTimer();
    popupOpenLocal.set(false);
    if (ctx?.openKeys().includes(subKey)) {
      ctx?.onSubMenuToggle(subKey, false);
    }
  };

  const scheduleClose = () => {
    clearTimer();
    leaveTimer = setTimeout(() => {
      closePopup();
    }, 120);
  };

  const handleTitlePress = () => {
    if (props.disabled) return;
    props.onTitleClick?.({ key: subKey });
    if (isInline()) {
      ctx?.onSubMenuToggle(subKey, !ctx.openKeys().includes(subKey));
    } else if (useClick()) {
      if (popupOpenLocal()) closePopup();
      else openPopup();
    }
  };

  const titleColor = () => {
    const c = colors();
    if (props.disabled) return c.disabledText;
    if (hasSelectedChild() || (isHorizontalTop() && isOpen())) return theme() === "dark" ? "#ffffff" : token().colorPrimary;
    if (hovered()) return c.textActive;
    return c.text;
  };

  const paddingLeft = () => {
    if (isHorizontalTop()) return token().padding;
    if (isCollapsedTop()) return 0;
    if (isInline()) return level * (ctx?.inlineIndent() ?? 24) - 8;
    return token().paddingSM;
  };

  const placement = (): AntdPlacement => (isHorizontalTop() ? "bottomLeft" : "rightTop");

  const renderExpandIcon = () => {
    if (isCollapsedTop() || isHorizontalTop()) return null;
    const custom = ctx?.expandIcon();
    if (custom !== undefined) {
      return typeof custom === "function"
        ? custom({ isOpen: isOpen(), isSubMenu: true, disabled: props.disabled })
        : custom;
    }
    return (
      <Icon
        name={isInline() ? (isOpen() ? "up" : "down") : "right"}
        size={12}
        color={titleColor()}
      />
    );
  };

  const childCtx: MenuContextProps | undefined = ctx
    ? {
        ...ctx,
        theme,
        level: isInline() ? level + 1 : 1,
        keyPath: [subKey, ...ctx.keyPath],
        inPopup: !isInline(),
        onItemClick: (info) => {
          if (!isInline()) {
            closePopup();
          }
          ctx.onItemClick(info);
        },
        closeAllPopups: () => {
          closePopup();
          ctx.closeAllPopups();
        },
      }
    : undefined;

  return (
    <View
      class={cx(
        ctx?.classes().subMenu?.item,
        props.class,
      )}
      style={props.style}
      onMouseEnter={() => {
        if (props.disabled) return;
        hovered.set(true);
        if (!isInline() && !useClick()) openPopup();
      }}
      onMouseLeave={() => {
        hovered.set(false);
        if (!isInline() && !useClick()) scheduleClose();
      }}
    >
      <View
        ref={(el) => {
          anchorRef = el;
        }}
        role="menuitem"
        disabled={props.disabled}
        accessibilityState={{ expanded: isOpen(), disabled: props.disabled }}
        onPress={handleTitlePress}
        class={ctx?.classes().subMenu?.itemTitle}
        style={mergeStyles(
          isHorizontalTop()
            ? {
                flexDirection: "row",
                alignItems: "center",
                height: 46,
                paddingHorizontal: token().padding,
                gap: token().marginXS,
                marginBottom: theme() === "dark" ? 0 : -1,
                borderBottomWidth: theme() === "dark" ? 0 : 2,
                borderColor:
                  theme() === "dark"
                    ? "transparent"
                    : hasSelectedChild() || isOpen() || hovered()
                      ? token().colorPrimary
                      : "transparent",
                backgroundColor:
                  theme() === "dark"
                    ? hasSelectedChild()
                      ? token().colorPrimary
                      : hovered()
                        ? "rgba(255,255,255,0.08)"
                        : "transparent"
                    : "transparent",
                cursor: props.disabled ? "not-allowed" : "pointer",
              }
            : {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: isCollapsedTop() ? "center" : "flex-start",
                minHeight: 40,
                marginHorizontal: 4,
                marginVertical: 2,
                paddingLeft: paddingLeft(),
                paddingRight: isCollapsedTop() ? 0 : token().paddingSM,
                borderRadius: token().borderRadiusLG,
                gap: isCollapsedTop() ? 0 : token().marginXS,
                backgroundColor: hovered() && !props.disabled ? colors().hoverBg : "transparent",
                cursor: props.disabled ? "not-allowed" : "pointer",
              },
          ctx?.styles().subMenu?.itemTitle,
        )}
      >
        <If when={props.icon !== undefined}>
          <IconColorContext.Provider value={() => titleColor()}>
            <View
              class={ctx?.classes().subMenu?.itemIcon}
              style={mergeStyles({ flexShrink: 0 }, ctx?.styles().subMenu?.itemIcon)}
            >
              {renderNode(props.icon, { color: titleColor(), fontSize: 16 })}
            </View>
          </IconColorContext.Provider>
        </If>

        <If when={!isCollapsedTop()}>
          <IconColorContext.Provider value={() => titleColor()}>
            <View
              class={ctx?.classes().subMenu?.itemContent}
              style={mergeStyles(
                { flex: isHorizontalTop() ? undefined : 1, minWidth: 0 },
                ctx?.styles().subMenu?.itemContent,
              )}
            >
              {renderNode(props.title, {
                color: titleColor(),
                fontSize: token().fontSize,
                lineHeight: Math.round(token().fontSize * token().lineHeight),
                fontWeight: hasSelectedChild() ? 500 : 400,
                numberOfLines: 1,
              })}
            </View>
          </IconColorContext.Provider>
        </If>

        {renderExpandIcon()}
      </View>

      <If when={isInline() && isOpen()}>
        <MenuContext.Provider value={childCtx}>
          <View
            class={ctx?.classes().subMenu?.list}
            style={mergeStyles(
              {
                backgroundColor: colors().subBg,
                paddingVertical: 2,
              },
              ctx?.styles().subMenu?.list,
            )}
          >
            {props.children}
          </View>
        </MenuContext.Provider>
      </If>

      <If when={!isInline()}>
        <PopupOverlay
          open={isOpen()}
          anchor={anchorRef}
          placement={placement()}
          offset={props.popupOffset ? props.popupOffset[0] : 4}
          onPressOutside={closePopup}
          onCancel={closePopup}
          onMouseEnter={() => {
            if (!useClick()) clearTimer();
          }}
          onMouseLeave={() => {
            if (!useClick()) scheduleClose();
          }}
          style={mergeStyles(
            {
              minWidth: 160,
              backgroundColor: colors().popupBg,
              borderRadius: token().borderRadiusLG,
              paddingVertical: 4,
              boxShadow: token().boxShadowSecondary,
              borderWidth: theme() === "dark" ? 0 : 1,
              borderColor: token().colorBorderSecondary,
            },
            ctx ? getPopupStyle(ctx.styles()) : undefined,
            props.popupStyle,
          )}
        >
          <MenuContext.Provider value={childCtx}>
            <View
              class={cx(
                ctx ? getPopupClassName(ctx.classes()) : undefined,
                props.popupClass,
              )}
            >
              {props.children}
            </View>
          </MenuContext.Provider>
        </PopupOverlay>
      </If>
    </View>
  );
}

function renderItemList(getItems: () => ItemType[], ctx: MenuContextProps): JSX.Element {
  return (
    <Each
      of={getItems().filter((it): it is NonNullable<ItemType> => it !== null)}
      key={(it, idx) => String((it as { key?: string | number }).key ?? `${it.type ?? "item"}-${idx}`)}
    >
      {(item) => {
        const raw = () => item();
        const type = () => raw().type;
        if (type() === "divider") {
          const d = raw() as MenuDividerType;
          return <MenuDivider dashed={d.dashed} class={d.class} style={d.style} />;
        }
        if (type() === "group") {
          const g = raw() as MenuItemGroupType;
          const groupTitle = () =>
            ctx.labelRender
              ? ctx.labelRender({
                  ...g,
                  key: g.key ?? "",
                  type: "group",
                  title: typeof g.title === "string" ? g.title : undefined,
                })
              : (g.label ?? g.title);
          return (
            <MenuItemGroup key={g.key} title={groupTitle()} class={g.class} style={g.style}>
              <If when={g.children && g.children.length > 0}>
                {() => renderItemList(() => (raw() as MenuItemGroupType).children ?? [], ctx)}
              </If>
            </MenuItemGroup>
          );
        }
        if ("children" in raw() && Array.isArray((raw() as SubMenuType).children)) {
          const sm = raw() as SubMenuType;
          const smRenderItem: RenderItem = {
            ...sm,
            type: "submenu",
            title: typeof sm.title === "string" ? sm.title : undefined,
          };
          const titleNode = ctx.labelRender ? ctx.labelRender(smRenderItem) : (sm.label ?? sm.title);
          const iconNode = ctx.iconRender ? ctx.iconRender(smRenderItem) : sm.icon;
          return (
            <SubMenu
              eventKey={String(sm.key)}
              title={titleNode}
              icon={iconNode}
              disabled={sm.disabled}
              theme={sm.theme}
              popupClass={sm.popupClass}
              popupStyle={sm.popupStyle}
              popupOffset={sm.popupOffset}
              class={sm.class}
              style={sm.style}
              onTitleClick={sm.onTitleClick}
              descendantKeys={collectDescendantKeys(sm.children)}
            >
              {renderItemList(() => (raw() as SubMenuType).children ?? [], ctx)}
            </SubMenu>
          );
        }
        const mi = raw() as MenuItemType;
        const labelNode = ctx.labelRender ? ctx.labelRender({ ...mi, type: "item" }) : (mi.label ?? mi.title);
        const iconNode = ctx.iconRender ? ctx.iconRender({ ...mi, type: "item" }) : mi.icon;
        const extraNode = ctx.extraRender ? ctx.extraRender({ ...mi, type: "item" }) : mi.extra;
        return (
          <MenuItem
            eventKey={String(mi.key)}
            title={labelNode}
            icon={iconNode}
            extra={extraNode}
            danger={mi.danger}
            disabled={mi.disabled}
            class={mi.class}
            style={mi.style}
            onClick={mi.onClick}
            onPress={mi.onPress}
          />
        );
      }}
    </Each>
  );
}

function MenuComponent(props: MenuProps): JSX.Element {
  const { getPrefixCls } = useConfig();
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

  const prefixCls = () => getPrefixCls("menu", override?.prefixCls ?? props.prefixCls);
  const mode = (): MenuMode => override?.mode ?? props.mode ?? "vertical";
  const theme = (): MenuTheme => props.theme ?? "light";
  const inlineCollapsed = () => Boolean(props.inlineCollapsed ?? props.siderCollapsed ?? sider?.siderCollapsed());
  const inlineIndent = () => props.inlineIndent ?? 24;
  const selectable = () => (override?.selectable !== undefined ? override.selectable : (props.selectable ?? true));
  const multiple = () => Boolean(props.multiple);
  const triggerSubMenuAction = () => props.triggerSubMenuAction ?? "hover";

  const resolvedClasses = (): MenuClassNamesSchema =>
    typeof props.classes === "function" ? props.classes({ props }) : (props.classes ?? {});
  const resolvedStyles = (): MenuStylesSchema =>
    typeof props.styles === "function" ? props.styles({ props }) : (props.styles ?? {});

  const colors = () => resolveMenuColors(theme(), token());

  const handleItemClick = (info: MenuInfo) => {
    props.onClick?.(info);
    override?.onClick?.();
    if (selectable()) {
      const cur = selectedKeys();
      const exists = cur.includes(info.key);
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
    const exists = cur.includes(key);
    if (open && !exists) {
      setOpenKeys([...cur, key]);
    } else if (!open && exists) {
      setOpenKeys(cur.filter((k) => k !== key));
    }
  };

  const ctxValue: MenuContextProps = {
    prefixCls,
    mode,
    theme,
    inlineCollapsed,
    inlineIndent,
    selectedKeys,
    openKeys,
    selectable,
    multiple,
    triggerSubMenuAction,
    expandIcon: () => override?.expandIcon ?? props.expandIcon,
    level: 1,
    keyPath: [],
    inPopup: false,
    classes: resolvedClasses,
    styles: resolvedStyles,
    onItemClick: handleItemClick,
    onSubMenuToggle: handleSubMenuToggle,
    closeAllPopups: () => setOpenKeys([]),
    labelRender: props.labelRender,
    extraRender: props.extraRender,
    iconRender: props.iconRender,
    itemIcon: props.itemIcon,
    subMenuSelectedKeys: (keys) => keys.some((k) => selectedKeys().includes(k)),
  };

  const isHorizontal = () => mode() === "horizontal";

  return (
    <MenuContext.Provider value={ctxValue}>
      <View
        role="menu"
        class={cx(
          override?.rootClass,
          props.rootClass,
          props.class,
          resolvedClasses().root,
        )}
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
                width: inlineCollapsed() ? 80 : undefined,
                paddingVertical: override ? 4 : 4,
                borderRightWidth: !override && theme() !== "dark" ? 1 : 0,
                borderColor: token().colorSplit,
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
