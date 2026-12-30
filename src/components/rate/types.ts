import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SizeType } from "../config-provider";

export interface RateCharacterInfo {
  index: number;
  value: number;
  count: number;
  disabled: boolean;
}

export interface RateProps {
  count?: number;
  value?: number;
  defaultValue?: number;
  allowHalf?: boolean;
  allowClear?: boolean;
  keyboard?: boolean;
  disabled?: boolean;
  character?: JSX.Element | ((info: RateCharacterInfo) => JSX.Element);
  tooltips?: Array<string | { title?: string }>;
  size?: SizeType;
  class?: string;
  rootClass?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  onChange?: (value: number) => void;
  onHoverChange?: (value: number) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}
