import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type AlertType = "success" | "info" | "warning" | "error";

export type AlertVariant = "filled" | "outlined";

export interface AlertSemanticClassNames {
  root?: string;
  icon?: string;
  section?: string;
  title?: string;
  description?: string;
  actions?: string;
  close?: string;
}

export interface AlertSemanticStyles {
  root?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  description?: StyleProp<TextStyle>;
  actions?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
}

export type AlertClassNamesType = SemanticClassNamesType<AlertProps, keyof AlertSemanticClassNames>;

export type AlertStylesType = AlertSemanticStyles | ((info: { props: AlertProps }) => AlertSemanticStyles);

export type AlertClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
      onClose?: () => void;
      afterClose?: () => void;
    };

export interface AlertProps {
  /** Type of Alert styles */
  type?: AlertType;
  /** Visual variant. `filled` uses a borderless fill, `outlined` renders a colored border. */
  variant?: AlertVariant;
  /** Whether Alert can be closed */
  closable?: AlertClosableType;
  /** Content of Alert */
  title?: JSX.Element;
  /** @deprecated please use `title` instead */
  message?: JSX.Element;
  /** Additional content of Alert */
  description?: JSX.Element;
  /** Trigger when closing animation ends */
  afterClose?: () => void;
  /** Callback when Alert is closed */
  onClose?: () => void;
  /** Whether to show icon */
  showIcon?: boolean;
  /** Custom icon */
  icon?: JSX.Element;
  /** Custom close icon */
  closeIcon?: JSX.Element;
  /** Customized action area */
  action?: JSX.Element;
  /** Whether to show as top banner */
  banner?: boolean;
  role?: string;
  id?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: AlertClassNamesType;
  styles?: AlertStylesType;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}
