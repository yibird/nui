import type { JSX, MouseEvent as NshMouseEvent, PressEvent, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { PresetColorKey } from "../../theme";
import type { SizeType } from "../config-provider";

export type ButtonType = "default" | "primary" | "dashed" | "link" | "text";

export type LegacyButtonType = ButtonType | "danger";

export type ButtonShape = "default" | "circle" | "round" | "square";

export type ButtonHTMLType = "submit" | "button" | "reset";

export type ButtonVariantType = "outlined" | "dashed" | "solid" | "filled" | "text" | "link";

export type ButtonColorType = "default" | "primary" | "danger" | PresetColorKey;

export type ButtonSemanticName = "root" | "icon" | "content";

export interface ButtonSemanticClassNames {
  root?: string;
  icon?: string;
  content?: string;
}

export interface ButtonSemanticStyles {
  root?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  content?: StyleProp<TextStyle>;
}

export type ButtonClassNamesType = SemanticClassNamesType<BaseButtonProps, ButtonSemanticName>;

export type ButtonStylesType = SemanticStylesType<BaseButtonProps, ButtonSemanticName, ViewStyle | TextStyle>;

export interface ButtonLoadingConfig {
  delay?: number;
  icon?: JSX.Element | (() => JSX.Element);
}

export interface BaseButtonProps {
  type?: ButtonType;
  color?: ButtonColorType;
  variant?: ButtonVariantType;
  icon?: JSX.Element;
  iconPlacement?: "start" | "end";
  /** @deprecated Alias for `iconPlacement` */
  iconPosition?: "start" | "end";
  shape?: ButtonShape;
  size?: SizeType;
  disabled?: boolean;
  loading?: boolean | ButtonLoadingConfig;
  ghost?: boolean;
  danger?: boolean;
  block?: boolean;
  autoFocus?: boolean;
  classes?: ButtonClassNamesType;
  styles?: ButtonStylesType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  tooltip?: JSX.Element;
  children?: JSX.Element;
}

export interface ButtonProps extends BaseButtonProps {
  href?: string;
  htmlType?: ButtonHTMLType;
  target?: "_self" | "_blank" | "_parent" | "_top" | string;
  autoInsertSpace?: boolean;
  onClick?: (e?: PressEvent) => void;
  onPress?: (e?: PressEvent) => void;
  onMouseEnter?: (e: NshMouseEvent) => void;
  onMouseLeave?: (e: NshMouseEvent) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}
