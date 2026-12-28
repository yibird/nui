import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export type SegmentedValue = string | number;

export type SegmentedSemanticName = "root" | "icon" | "label" | "item";

export interface SegmentedLabeledOption<ValueType extends SegmentedValue = SegmentedValue> {
  value: ValueType;
  label?: JSX.Element;
  icon?: JSX.Element;
  disabled?: boolean;
  title?: string;
  tooltip?: string | { title?: string };
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export type SegmentedOption<ValueType extends SegmentedValue = SegmentedValue> =
  | ValueType
  | SegmentedLabeledOption<ValueType>;

export type SegmentedOptions<ValueType extends SegmentedValue = SegmentedValue> =
  SegmentedOption<ValueType>[];

export interface SegmentedProps<ValueType extends SegmentedValue = SegmentedValue> {
  options: SegmentedOptions<ValueType>;
  value?: ValueType;
  defaultValue?: ValueType;
  block?: boolean;
  disabled?: boolean;
  size?: SizeType;
  shape?: "default" | "round";
  vertical?: boolean;
  orientation?: "horizontal" | "vertical";
  name?: string;
  onChange?: (value: ValueType) => void;
  iconRender?: (option: SegmentedLabeledOption<ValueType>) => JSX.Element;
  labelRender?: (option: SegmentedLabeledOption<ValueType>) => JSX.Element;
  classes?: SemanticClassNamesType<SegmentedProps<ValueType>, SegmentedSemanticName>;
  styles?: SemanticStylesType<SegmentedProps<ValueType>, SegmentedSemanticName>;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
}
