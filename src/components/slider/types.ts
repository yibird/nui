import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type SliderValue = number | number[];

export interface SliderMarkObj {
  style?: StyleProp<ViewStyle>;
  label?: JSX.Element;
}

export type SliderMarks = Record<number, JSX.Element | SliderMarkObj>;

export type SliderTooltipPlacement = "top" | "bottom" | "left" | "right";

export interface SliderTooltipProps {
  open?: boolean;
  formatter?: ((value?: number) => JSX.Element) | null;
  placement?: SliderTooltipPlacement;
  autoAdjustOverflow?: boolean;
  getPopupContainer?: (triggerNode: unknown) => unknown;
}

export interface SliderRangeConfig {
  draggableTrack?: boolean;
  editable?: boolean;
  minCount?: number;
  maxCount?: number;
}

export interface SliderRef {
  focus: () => void;
  blur: () => void;
}

export type SliderSemanticName = "root" | "tracks" | "track" | "rail" | "handle";

export interface SliderProps {
  min?: number;
  max?: number;
  step?: number | null;
  value?: SliderValue;
  defaultValue?: SliderValue;
  range?: boolean | SliderRangeConfig;
  orientation?: "horizontal" | "vertical";
  vertical?: boolean;
  reverse?: boolean;
  disabled?: boolean | boolean[];
  dots?: boolean;
  included?: boolean;
  keyboard?: boolean;
  startPoint?: number;
  marks?: SliderMarks;
  tooltip?: SliderTooltipProps;
  class?: string;
  rootClass?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<SliderProps, SliderSemanticName>;
  styles?: SemanticStylesType<SliderProps, SliderSemanticName>;
  onChange?: (value: SliderValue) => void;
  onChangeComplete?: (value: SliderValue) => void;
}
