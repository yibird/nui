import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { DropdownProps } from "../dropdown";

export interface BreadcrumbMenuItem {
  key?: string | number;
  title?: JSX.Element;
  label?: JSX.Element;
  icon?: JSX.Element;
  extra?: JSX.Element;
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
