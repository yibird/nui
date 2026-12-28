import type { JSX, MouseEvent as NshMouseEvent, PressEvent, ScrollRef, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type FloatButtonType = "default" | "primary";

export type FloatButtonShape = "circle" | "square";

export type FloatButtonGroupTrigger = "click" | "hover";

export type FloatButtonPlacement = "top" | "left" | "right" | "bottom";

export type FloatButtonSemanticName = "root" | "icon" | "content";

export type FloatButtonGroupSemanticName =
  | "root"
  | "list"
  | "item"
  | "itemIcon"
  | "itemContent"
  | "trigger"
  | "triggerIcon"
  | "triggerContent";

export interface FloatButtonBadgeProps {
  count?: number;
  dot?: boolean;
  overflowCount?: number;
  color?: string;
  showZero?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export interface FloatButtonGroupContextValue {
  shape: () => FloatButtonShape;
  inGroup: boolean;
}

export interface FloatButtonProps {
  icon?: JSX.Element;
  /** @deprecated Use `content` instead */
  description?: JSX.Element;
  content?: JSX.Element;
  type?: FloatButtonType;
  shape?: FloatButtonShape;
  tooltip?: JSX.Element;
  href?: string;
  target?: "_self" | "_blank" | "_parent" | "_top" | string;
  badge?: FloatButtonBadgeProps;
  disabled?: boolean;
  ariaLabel?: string;
  accessibilityLabel?: string;
  classes?: SemanticClassNamesType<FloatButtonProps, FloatButtonSemanticName>;
  styles?: SemanticStylesType<FloatButtonProps, FloatButtonSemanticName, ViewStyle | TextStyle>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onClick?: (e?: PressEvent) => void;
  onPress?: (e?: PressEvent) => void;
  onMouseEnter?: (e: NshMouseEvent) => void;
  onMouseLeave?: (e: NshMouseEvent) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export interface FloatButtonGroupProps extends Omit<FloatButtonProps, "classes" | "styles"> {
  trigger?: FloatButtonGroupTrigger;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeIcon?: JSX.Element;
  placement?: FloatButtonPlacement;
  classes?: SemanticClassNamesType<FloatButtonGroupProps, FloatButtonGroupSemanticName>;
  styles?: SemanticStylesType<FloatButtonGroupProps, FloatButtonGroupSemanticName, ViewStyle | TextStyle>;
  children?: JSX.Element;
}

export interface BackTopProps extends Omit<FloatButtonProps, "target"> {
  visibilityHeight?: number;
  duration?: number;
  /** Optional scroll view ref to scroll to top on press */
  scrollRef?: ScrollRef | null | (() => ScrollRef | null | undefined);
  /** Optional reactive scroll offset to toggle visibility against `visibilityHeight` */
  scrollTop?: number;
  showProgress?: boolean;
}
