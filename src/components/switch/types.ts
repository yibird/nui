import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type SwitchSize = "default" | "small" | "medium" | "middle";

export type SwitchCheckedValueType = boolean | string | number | object;

export type SwitchSemanticName = "root" | "content" | "indicator";

export interface SwitchProps {
  size?: SwitchSize;
  checked?: SwitchCheckedValueType;
  defaultChecked?: SwitchCheckedValueType;
  value?: SwitchCheckedValueType;
  defaultValue?: SwitchCheckedValueType;
  checkedValue?: SwitchCheckedValueType;
  unCheckedValue?: SwitchCheckedValueType;
  checkedChildren?: JSX.Element;
  unCheckedChildren?: JSX.Element;
  disabled?: boolean;
  loading?: boolean;
  autoFocus?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<SwitchProps, SwitchSemanticName>;
  styles?: SemanticStylesType<SwitchProps, SwitchSemanticName, ViewStyle & TextStyle>;
  onChange?: (checked: SwitchCheckedValueType) => void;
  onClick?: (checked: SwitchCheckedValueType) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}
