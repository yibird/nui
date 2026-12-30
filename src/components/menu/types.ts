import type { AccessibilityRole, JSX, StyleProp, ViewStyle } from "nsh";
import type { TooltipProps } from "../tooltip";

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
  tooltip?: false | TooltipProps;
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
  subMenuOpenDelay?: number;
  subMenuCloseDelay?: number;
  expandIcon?: JSX.Element | ((info: { isOpen?: boolean; isSubMenu?: boolean; disabled?: boolean }) => JSX.Element);
  overflowedIndicator?: JSX.Element;
  popupRender?: (node: JSX.Element) => JSX.Element;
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
  tooltip?: false | TooltipProps;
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
  popupMode?: "dropdown";
}

export interface MenuColors {
  bg: string;
  subBg: string;
  popupBg: string;
  text: string;
  textActive: string;
  textSelected: string;
  selectedBg: string;
  selectedHoverBg: string;
  hoverBg: string;
  groupText: string;
  divider: string;
  disabledText: string;
  dangerText: string;
  dangerHoverText: string;
  dangerHoverBg: string;
  dangerSelectedBg: string;
  dangerSelectedText: string;
}

export interface MenuContextProps {
  prefixCls: () => string;
  mode: () => MenuMode;
  theme: () => MenuTheme;
  inlineCollapsed: () => boolean;
  inlineIndent: () => number;
  selectedKeys: () => string[];
  selectedKeySet?: () => Set<string>;
  openKeys: () => string[];
  openKeySet?: () => Set<string>;
  isControlledOpen?: () => boolean;
  registerSubMenuChildKey?: (key: string) => () => void;
  colors?: () => MenuColors;
  selectable: () => boolean;
  multiple: () => boolean;
  triggerSubMenuAction: () => "hover" | "click";
  subMenuOpenDelay: () => number;
  subMenuCloseDelay: () => number;
  expandIcon: () => MenuProps["expandIcon"];
  popupRender?: (node: JSX.Element) => JSX.Element;
  level: number;
  keyPath: string[];
  inPopup: boolean;
  inGroup?: boolean;
  isDropdown: boolean;
  classes: () => MenuClassNamesSchema;
  styles: () => MenuStylesSchema;
  onItemClick: (info: MenuInfo) => void;
  onSubMenuToggle: (key: string, open: boolean) => void;
  animateInlineLayout?: (duration?: number) => void;
  closeAllPopups: () => void;
  cancelParentClose?: () => void;
  scheduleParentClose?: () => void;
  labelRender?: (item: RenderItem) => JSX.Element;
  extraRender?: (item: RenderItem) => JSX.Element;
  iconRender?: (item: RenderItem) => JSX.Element;
  itemIcon?: MenuProps["itemIcon"];
  subMenuSelectedKeys: (keys: string[]) => boolean;
}
