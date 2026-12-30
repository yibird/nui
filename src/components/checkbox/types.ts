import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type CheckedValueType = boolean | string | number | object;

export interface CheckboxChangeEvent {
  target: {
    checked: boolean;
    value?: unknown;
    name?: string;
  };
  checked: boolean;
  value?: unknown;
}

export interface CheckboxOptionType {
  label: JSX.Element;
  value: unknown;
  style?: StyleProp<ViewStyle>;
  class?: string;
  disabled?: boolean;
  title?: string;
  onChange?: (e: CheckboxChangeEvent) => void;
}

export interface CheckboxGroupContextValue {
  value: () => unknown[];
  valueSet?: () => Set<unknown>;
  disabled: () => boolean | undefined;
  name: () => string | undefined;
  toggleOption: (option: { value: unknown; disabled?: boolean }) => void;
}

export type CheckboxSemanticName = "root" | "icon" | "label";

export interface CheckboxProps {
  checked?: CheckedValueType;
  defaultChecked?: CheckedValueType;
  autoFocus?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  value?: unknown;
  name?: string;
  checkedValue?: CheckedValueType;
  unCheckedValue?: CheckedValueType;
  skipGroup?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<CheckboxProps, CheckboxSemanticName>;
  styles?: SemanticStylesType<CheckboxProps, CheckboxSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (e: CheckboxChangeEvent) => void;
  onClick?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export type CheckboxGroupSemanticName = "root" | "item" | "itemIcon" | "itemLabel";

export interface CheckboxGroupProps {
  options?: Array<CheckboxOptionType | string | number>;
  value?: unknown[];
  defaultValue?: unknown[];
  disabled?: boolean;
  name?: string;
  labelRender?: (params: { item: CheckboxOptionType; index: number }) => JSX.Element;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<CheckboxGroupProps, CheckboxGroupSemanticName>;
  styles?: SemanticStylesType<CheckboxGroupProps, CheckboxGroupSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (checkedValue: unknown[]) => void;
}
