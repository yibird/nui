import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type ProgressType = "line" | "circle" | "dashboard";

export type ProgressStatus = "normal" | "exception" | "active" | "success";

export type ProgressSize = "small" | "medium" | "default";

export type GapPlacement = "top" | "bottom" | "start" | "end";

export type GapPosition = "top" | "bottom" | "left" | "right";

export type StringGradients = Record<string, string>;

export interface FromToGradients {
  from: string;
  to: string;
}

export type ProgressGradient = { direction?: string } & (StringGradients | FromToGradients);

export interface SuccessProps {
  percent?: number;
  strokeColor?: string;
}

export interface PercentPositionType {
  align?: "start" | "center" | "end";
  type?: "inner" | "outer";
}

export interface ProgressSemanticClassNames {
  root?: string;
  body?: string;
  rail?: string;
  track?: string;
  indicator?: string;
}

export interface ProgressSemanticStyles {
  root?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
  rail?: StyleProp<ViewStyle>;
  track?: StyleProp<ViewStyle>;
  indicator?: StyleProp<TextStyle>;
}

export type ProgressClassNamesType = SemanticClassNamesType<ProgressProps, keyof ProgressSemanticClassNames>;

export type ProgressStylesType = ProgressSemanticStyles | ((info: { props: ProgressProps }) => ProgressSemanticStyles);

export interface ProgressProps {
  type?: ProgressType;
  percent?: number;
  success?: SuccessProps;
  format?: (percent?: number, successPercent?: number) => JSX.Element;
  status?: ProgressStatus;
  showInfo?: boolean;
  strokeWidth?: number;
  strokeLinecap?: "butt" | "square" | "round";
  strokeColor?: string | string[] | ProgressGradient;
  /** @deprecated Please use `railColor` instead */
  trailColor?: string;
  railColor?: string;
  /** @deprecated Please use `size` instead */
  width?: number;
  size?: number | [number | string, number] | ProgressSize | { width?: number; height?: number };
  steps?: number | { count: number; gap: number };
  gapDegree?: number;
  gapPlacement?: GapPlacement;
  gapPosition?: GapPosition;
  percentPosition?: PercentPositionType;
  rounding?: (step: number) => number;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: ProgressClassNamesType;
  styles?: ProgressStylesType;
}
