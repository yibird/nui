import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type NoticeType = "info" | "success" | "error" | "warning" | "loading";

export interface MessageSemanticClassNames {
  list?: string;
  listContent?: string;
  root?: string;
  wrapper?: string;
  icon?: string;
  title?: string;
}

export interface MessageSemanticStyles {
  list?: StyleProp<ViewStyle>;
  listContent?: StyleProp<ViewStyle>;
  root?: StyleProp<ViewStyle>;
  wrapper?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
}

export type ArgsClassNamesType = SemanticClassNamesType<ArgsProps, keyof MessageSemanticClassNames>;

export type ArgsStylesType = MessageSemanticStyles | ((info: { props: ArgsProps }) => MessageSemanticStyles);

export interface ConfigOptions {
  top?: string | number;
  duration?: number;
  prefixCls?: string;
  maxCount?: number;
  rtl?: boolean;
  pauseOnHover?: boolean;
  classes?: ArgsClassNamesType;
  styles?: ArgsStylesType;
}

export interface ArgsProps {
  content: JSX.Element;
  duration?: number | null | false;
  type?: NoticeType;
  onClose?: () => void;
  icon?: JSX.Element;
  key?: string | number;
  style?: StyleProp<ViewStyle>;
  class?: string;
  classes?: ArgsClassNamesType;
  styles?: ArgsStylesType;
  onClick?: () => void;
  pauseOnHover?: boolean;
}

export type JointContent = ArgsProps | JSX.Element;

export interface MessageType extends PromiseLike<boolean> {
  (): void;
}

export type TypeOpen = (
  content: JointContent,
  duration?: number | (() => void),
  onClose?: () => void,
) => MessageType;

export interface MessageInstance {
  info: TypeOpen;
  success: TypeOpen;
  error: TypeOpen;
  warning: TypeOpen;
  loading: TypeOpen;
  open: (args: ArgsProps) => MessageType;
  destroy: (key?: string | number) => void;
}
