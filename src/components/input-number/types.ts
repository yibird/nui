import type { InputRef, InputStyle, JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";

export type ValueType = number | string;

export type InputNumberStatus = "" | "warning" | "error";

export interface InputNumberStepContext {
  offset: ValueType;
  type: "up" | "down";
  emitter: "handler" | "keyboard" | "wheel";
}

export type InputNumberSemanticName = "root" | "prefix" | "suffix" | "clear" | "input" | "actions" | "action";

export interface InputNumberProps {
  value?: ValueType | null;
  defaultValue?: ValueType | null;
  min?: ValueType;
  max?: ValueType;
  step?: ValueType;
  precision?: number;
  decimalSeparator?: string;
  formatter?: (value: ValueType | undefined, info: { userTyping: boolean; input: string }) => string;
  parser?: (displayValue: string | undefined) => ValueType;
  controls?: boolean | { upIcon?: JSX.Element; downIcon?: JSX.Element };
  mode?: "input" | "spinner";
  keyboard?: boolean;
  stringMode?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  size?: SizeType;
  variant?: VariantType;
  bordered?: boolean;
  status?: InputNumberStatus;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  changeOnWheel?: boolean;
  changeOnBlur?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<InputNumberProps, InputNumberSemanticName>;
  styles?: SemanticStylesType<InputNumberProps, InputNumberSemanticName, ViewStyle & TextStyle & InputStyle>;
  ref?: InputRef | ((node: InputRef) => void);
  onChange?: (value: ValueType | null) => void;
  onInput?: (text: string) => void;
  onStep?: (value: ValueType, info: InputNumberStepContext) => void;
  onPressEnter?: (e: { value: string; text: string }) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
}
