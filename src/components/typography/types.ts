import type { JSX, PressEvent, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type BaseType = "secondary" | "success" | "warning" | "danger";

export type TypographySemanticName = "root" | "actions" | "action" | "textarea";

export interface CopyConfig {
  text?: string | (() => string | Promise<string>);
  onCopy?: (e?: PressEvent) => void;
  icon?: JSX.Element | [JSX.Element, JSX.Element];
  tooltips?: JSX.Element | [JSX.Element, JSX.Element] | false;
  format?: "text/plain" | "text/html";
}

export interface EditConfig {
  text?: string;
  editing?: boolean;
  icon?: JSX.Element;
  tooltip?: JSX.Element;
  onStart?: () => void;
  onChange?: (value: string) => void;
  onCancel?: () => void;
  onEnd?: () => void;
  maxLength?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  triggerType?: Array<"icon" | "text">;
  enterIcon?: JSX.Element | null;
}

export interface EllipsisConfig {
  rows?: number;
  expandable?: boolean | "collapsible";
  suffix?: string;
  symbol?: JSX.Element | ((expanded: boolean) => JSX.Element);
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpand?: (e: PressEvent | undefined, info: { expanded: boolean }) => void;
  onEllipsis?: (ellipsis: boolean) => void;
  tooltip?: JSX.Element;
}

export interface ActionsConfig {
  placement?: "start" | "end";
}

export interface TypographyProps {
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  id?: string;
  testID?: string;
  children?: JSX.Element;
}

export interface TypographyBlockProps {
  title?: string;
  editable?: boolean | EditConfig;
  copyable?: boolean | CopyConfig;
  type?: BaseType;
  disabled?: boolean;
  ellipsis?: boolean | EllipsisConfig;
  actions?: ActionsConfig;
  code?: boolean;
  mark?: boolean;
  underline?: boolean;
  delete?: boolean;
  strong?: boolean;
  keyboard?: boolean;
  italic?: boolean;
  classes?: SemanticClassNamesType<TypographyBlockProps, TypographySemanticName>;
  styles?: SemanticStylesType<TypographyBlockProps, TypographySemanticName, ViewStyle | TextStyle>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<TextStyle>;
  id?: string;
  testID?: string;
  onClick?: (e?: PressEvent) => void;
  onPress?: (e?: PressEvent) => void;
  onCopy?: (e?: PressEvent) => void;
  onExpand?: (expanded: boolean, e?: PressEvent) => void;
  children?: JSX.Element;
}

export type TypographyTextProps = TypographyBlockProps;

export interface TypographyTitleProps extends Omit<TypographyBlockProps, "strong"> {
  level?: 1 | 2 | 3 | 4 | 5;
}

export type TypographyParagraphProps = TypographyBlockProps;

export interface TypographyLinkProps extends TypographyBlockProps {
  href?: string;
  target?: string;
  rel?: string;
}
