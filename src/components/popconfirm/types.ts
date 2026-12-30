import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type PopconfirmButtonType = "primary" | "default" | "dashed" | "link" | "text" | "danger";

export type PopconfirmTrigger = "click" | "hover" | "focus";

export interface PopconfirmActionButtonProps {
  disabled?: boolean;
  danger?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface PopconfirmSemanticClassNames {
  root?: string;
  container?: string;
  title?: string;
  content?: string;
  icon?: string;
}

export interface PopconfirmSemanticStyles {
  root?: StyleProp<ViewStyle>;
  container?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  content?: StyleProp<TextStyle>;
  icon?: StyleProp<ViewStyle>;
}

export type PopconfirmClassNamesType = SemanticClassNamesType<PopconfirmProps, keyof PopconfirmSemanticClassNames>;

export type PopconfirmStylesType = PopconfirmSemanticStyles | ((info: { props: PopconfirmProps }) => PopconfirmSemanticStyles);

export interface PopconfirmProps {
  title?: JSX.Element;
  description?: JSX.Element;
  icon?: JSX.Element;
  okText?: JSX.Element;
  cancelText?: JSX.Element;
  okType?: PopconfirmButtonType;
  okButtonProps?: PopconfirmActionButtonProps;
  cancelButtonProps?: PopconfirmActionButtonProps;
  showCancel?: boolean;
  placement?: AntdPlacement;
  trigger?: PopconfirmTrigger | PopconfirmTrigger[];
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  arrow?: boolean | { pointAtCenter?: boolean };
  zIndex?: number;
  destroyOnHidden?: boolean;
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void | Promise<unknown>;
  onCancel?: () => void;
  onPopupClick?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: PopconfirmClassNamesType;
  styles?: PopconfirmStylesType;
  children?: JSX.Element;
}
