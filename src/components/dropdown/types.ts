import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { ButtonHTMLType, ButtonLoadingConfig } from "../button/types";
import type { SizeType } from "../config-provider";
import type { MenuInfo, MenuProps } from "../menu";

export type DropdownPlacement =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight"
  | "top"
  | "bottom"
  | "left"
  | "leftTop"
  | "leftBottom"
  | "right"
  | "rightTop"
  | "rightBottom";

export type DropdownTrigger = "click" | "hover" | "contextmenu" | "contextMenu";

export interface DropdownArrowOptions {
  pointAtCenter?: boolean;
}

export interface DropdownSemanticClassNames {
  root?: string;
  menu?: string;
  item?: string;
  itemTitle?: string;
  itemIcon?: string;
  itemContent?: string;
}

export interface DropdownSemanticStyles {
  root?: StyleProp<ViewStyle>;
  menu?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  itemIcon?: StyleProp<ViewStyle>;
  itemContent?: StyleProp<ViewStyle>;
}

export type DropdownClassNamesType = SemanticClassNamesType<DropdownProps, keyof DropdownSemanticClassNames>;

export type DropdownStylesType = SemanticStylesType<DropdownProps, keyof DropdownSemanticStyles>;

export interface DropdownEmits {
  openChange: (open: boolean, info: { source: "trigger" | "menu" }) => void;
  menuClick: (info: MenuInfo) => void;
}

export interface DropdownEmitsProps {
  onOpenChange?: DropdownEmits["openChange"];
  onMenuClick?: DropdownEmits["menuClick"];
}

export interface DropdownProps extends DropdownEmitsProps {
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: DropdownClassNamesType;
  styles?: DropdownStylesType;
  menu?: MenuProps;
  autoFocus?: boolean;
  arrow?: boolean | DropdownArrowOptions;
  trigger?: DropdownTrigger[];
  popupRender?: (node: JSX.Element) => JSX.Element;
  /** Alias of `popupRender` for convenience / antdv5 compatibility */
  dropdownRender?: (node: JSX.Element) => JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  destroyOnHidden?: boolean;
  placement?: DropdownPlacement;
  forceRender?: boolean;
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  openClassName?: string;
  autoAdjustOverflow?: boolean | { adjustX?: boolean | number; adjustY?: boolean | number };
  children?: JSX.Element;
}

export interface DropdownButtonProps extends DropdownProps {
  type?: "primary" | "default" | "dashed" | "text" | "link";
  size?: SizeType;
  danger?: boolean;
  ghost?: boolean;
  htmlType?: ButtonHTMLType;
  href?: string;
  loading?: boolean | ButtonLoadingConfig;
  icon?: JSX.Element;
  onClick?: () => void;
  onPress?: () => void;
  buttonsRender?: (buttons: [JSX.Element, JSX.Element]) => [JSX.Element, JSX.Element];
}
