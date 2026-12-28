import type { InputRef, InputStyle, JSX, KeyboardType, ReturnKeyType, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";

export type InputStatus = "" | "warning" | "error";

export type AllowClearConfig = boolean | { clearIcon?: JSX.Element };

export interface InputChangeEvent {
  value: string;
  target: { value: string };
}

export interface InputCountConfig {
  max?: number;
  show?: boolean | ((info: { value: string; count: number; maxLength?: number }) => JSX.Element);
  strategy?: (value: string) => number;
  exceedFormatter?: (value: string, config: { max: number }) => string;
}

export type InputSemanticName = "root" | "prefix" | "suffix" | "clear" | "input" | "count";

export interface InputSemanticClassNames {
  root?: string;
  prefix?: string;
  suffix?: string;
  clear?: string;
  input?: string;
  count?: string;
}

export interface InputSemanticStyles {
  root?: StyleProp<ViewStyle>;
  prefix?: StyleProp<ViewStyle>;
  suffix?: StyleProp<ViewStyle>;
  clear?: StyleProp<ViewStyle>;
  input?: StyleProp<TextStyle>;
  count?: StyleProp<TextStyle>;
}

export interface InputProps {
  value?: string | number;
  defaultValue?: string | number;
  type?: string;
  placeholder?: string;
  size?: SizeType;
  variant?: VariantType;
  bordered?: boolean;
  status?: InputStatus;
  disabled?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  allowClear?: AllowClearConfig;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  showCount?: boolean | ((info: { value: string; count: number; maxLength?: number }) => JSX.Element);
  maxLength?: number;
  maxlength?: number;
  count?: InputCountConfig;
  autoFocus?: boolean;
  autoComplete?: string;
  keyboardType?: KeyboardType;
  returnKeyType?: ReturnKeyType;
  selectTextOnFocus?: boolean;
  masked?: boolean;
  hidden?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<InputProps, InputSemanticName>;
  styles?: SemanticStylesType<InputProps, InputSemanticName, ViewStyle & TextStyle & InputStyle>;
  ref?: InputRef | ((node: InputRef) => void);
  onChange?: (e: InputChangeEvent) => void;
  onInput?: (e: InputChangeEvent) => void;
  onPressEnter?: (e: { value: string; text: string }) => void;
  onSubmit?: (e: { text: string }) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  onKeyPress?: (e: { key: string }) => void;
  onCompositionChange?: (e: { composing: boolean; text: string }) => void;
}

export type TextAreaSemanticName = "root" | "textarea" | "count";

export interface TextAreaProps {
  value?: string | number;
  defaultValue?: string | number;
  placeholder?: string;
  size?: SizeType;
  variant?: VariantType;
  bordered?: boolean;
  status?: InputStatus;
  disabled?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  allowClear?: AllowClearConfig;
  showCount?: boolean | ((info: { value: string; count: number; maxLength?: number }) => JSX.Element);
  maxLength?: number;
  maxlength?: number;
  count?: InputCountConfig;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  autoFocus?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TextAreaProps, TextAreaSemanticName>;
  styles?: SemanticStylesType<TextAreaProps, TextAreaSemanticName, ViewStyle & TextStyle & InputStyle>;
  ref?: InputRef | ((node: InputRef) => void);
  onChange?: (e: InputChangeEvent) => void;
  onInput?: (e: InputChangeEvent) => void;
  onPressEnter?: (e: { value: string; text: string }) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  onResize?: (size: { width: number; height: number }) => void;
}

export type VisibilityToggle =
  | boolean
  | {
      visible?: boolean;
      onVisibleChange?: (visible: boolean) => void;
    };

export interface InputPasswordProps extends Omit<InputProps, "type" | "masked"> {
  visibilityToggle?: VisibilityToggle;
  action?: "click" | "hover";
  iconRender?: (params: { visible: boolean }) => JSX.Element;
  iconVisible?: boolean;
}

export interface InputSearchProps extends InputProps {
  enterButton?: boolean | JSX.Element;
  searchIcon?: JSX.Element;
  loading?: boolean;
  onSearch?: (value: string, info?: { source?: "clear" | "input" }) => void;
}

export type OTPSemanticName = "root" | "input" | "separator";

export interface InputOTPProps {
  length?: number;
  variant?: VariantType;
  size?: SizeType;
  defaultValue?: string;
  value?: string;
  formatter?: (value: string) => string;
  separator?: JSX.Element | ((index: number) => JSX.Element);
  disabled?: boolean;
  status?: InputStatus;
  mask?: boolean | string;
  autoFocus?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<InputOTPProps, OTPSemanticName>;
  styles?: SemanticStylesType<InputOTPProps, OTPSemanticName, ViewStyle & TextStyle & InputStyle>;
  onChange?: (value: string) => void;
  onInput?: (cells: string[]) => void;
  onFocus?: (index: number) => void;
}

export interface InputGroupProps {
  size?: "large" | "small" | "default" | "middle";
  compact?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}
