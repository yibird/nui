import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type NotificationPlacement =
  | "top"
  | "topLeft"
  | "topRight"
  | "bottom"
  | "bottomLeft"
  | "bottomRight";

export type NotificationIconType = "success" | "info" | "error" | "warning";

export interface NotificationSemanticClassNames {
  list?: string;
  listContent?: string;
  wrapper?: string;
  root?: string;
  title?: string;
  description?: string;
  actions?: string;
  icon?: string;
  section?: string;
  close?: string;
  progress?: string;
}

export interface NotificationSemanticStyles {
  list?: StyleProp<ViewStyle>;
  listContent?: StyleProp<ViewStyle>;
  wrapper?: StyleProp<ViewStyle>;
  root?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  description?: StyleProp<TextStyle>;
  actions?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
  progress?: StyleProp<ViewStyle>;
}

export type NotificationClassNamesType = SemanticClassNamesType<ArgsProps, keyof NotificationSemanticClassNames>;
export type NotificationStylesType = NotificationSemanticStyles | ((info: { props: ArgsProps }) => NotificationSemanticStyles);

export type NotificationClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
      onClose?: () => void;
    };

export interface ArgsProps {
  title?: JSX.Element;
  /** @deprecated please use `title` instead */
  message?: JSX.Element;
  description?: JSX.Element;
  actions?: JSX.Element;
  /** @deprecated please use `actions` instead */
  btn?: JSX.Element;
  key?: string | number;
  onClose?: () => void;
  duration?: number | null | false;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  icon?: JSX.Element;
  placement?: NotificationPlacement;
  style?: StyleProp<ViewStyle>;
  class?: string;
  classes?: NotificationClassNamesType;
  styles?: NotificationStylesType;
  readonly type?: NotificationIconType;
  onClick?: () => void;
  closeIcon?: JSX.Element;
  closable?: NotificationClosableType;
  role?: "alert" | "status";
}

export interface NotificationConfig {
  top?: number;
  bottom?: number;
  prefixCls?: string;
  placement?: NotificationPlacement;
  maxCount?: number;
  rtl?: boolean;
  duration?: number | null | false;
  showProgress?: boolean;
  pauseOnHover?: boolean;
  closeIcon?: JSX.Element;
  closable?: NotificationClosableType;
  classes?: NotificationClassNamesType;
  styles?: NotificationStylesType;
}

export interface NotificationInstance {
  success: (args: ArgsProps) => void;
  error: (args: ArgsProps) => void;
  info: (args: ArgsProps) => void;
  warning: (args: ArgsProps) => void;
  open: (args: ArgsProps) => void;
  destroy: (key?: string | number) => void;
}
