import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export type RadioGroupButtonStyle = "outline" | "solid";

export type RadioGroupOptionType = "default" | "button";

export interface RadioOptionType {
  label: JSX.Element;
  value: unknown;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  title?: string;
}

export interface RadioChangeEvent {
  target: {
    checked: boolean;
    value?: unknown;
    name?: string;
  };
  checked: boolean;
  value?: unknown;
}

export interface RadioGroupContextValue {
  value: () => unknown;
  disabled: () => boolean | undefined;
  name: () => string | undefined;
  optionType: () => RadioGroupOptionType;
  buttonStyle: () => RadioGroupButtonStyle;
  size: () => "small" | "middle" | "large";
  block: () => boolean;
  vertical: () => boolean;
  select: (value: unknown) => void;
  registerButton: (id: string) => () => void;
  getButtonPos: (id: string) => { isFirst: boolean; isLast: boolean } | null;
  hasButtons: () => boolean;
  registerOption?: (id: string, getValue: () => unknown, getDisabled: () => boolean) => () => void;
  onArrowKey?: (key: string) => void;
}

export type RadioSemanticName = "root" | "icon" | "label";

export interface RadioProps {
  checked?: boolean;
  defaultChecked?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
  value?: unknown;
  name?: string;
  optionType?: RadioGroupOptionType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<RadioProps, RadioSemanticName>;
  styles?: SemanticStylesType<RadioProps, RadioSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (e: RadioChangeEvent) => void;
  onClick?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export interface RadioButtonProps extends RadioProps {
  /** Internal position flags applied by RadioGroup when rendering options */
  _isFirst?: boolean;
  _isLast?: boolean;
}

export type RadioGroupSemanticName = "root" | "item" | "itemIcon" | "itemLabel";

export interface RadioGroupProps {
  options?: Array<RadioOptionType | string | number>;
  value?: unknown;
  defaultValue?: unknown;
  size?: SizeType;
  disabled?: boolean;
  name?: string;
  optionType?: RadioGroupOptionType;
  buttonStyle?: RadioGroupButtonStyle;
  block?: boolean;
  vertical?: boolean;
  orientation?: "horizontal" | "vertical";
  labelRender?: (params: { item: RadioOptionType; index: number }) => JSX.Element;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<RadioGroupProps, RadioGroupSemanticName>;
  styles?: SemanticStylesType<RadioGroupProps, RadioGroupSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (value: unknown) => void;
}
