import type { JSX, StyleProp, ViewStyle } from "nsh";

export interface BorderBeamGradientItem {
  color: string;
  percent: number;
}

export type BorderBeamGradient = BorderBeamGradientItem[];

export type BorderBeamColor = string | BorderBeamGradient;

export interface BorderBeamItem {
  color?: BorderBeamColor;
  lineWidth?: number | string;
  outset?: number | string;
  size?: number | string;
}

export interface BorderBeamProps {
  prefixCls?: string;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  color?: BorderBeamColor;
  count?: number;
  duration?: number;
  items?: BorderBeamItem[];
  lineWidth?: number | string;
  outset?: number | string;
  size?: number | string;
  borderRadius?: number;
  children?: JSX.Element;
}
