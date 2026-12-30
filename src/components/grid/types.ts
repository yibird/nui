import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { Breakpoint } from "../_utils/responsive";

export type RowAlign = "top" | "middle" | "bottom" | "stretch";

export type RowJustify =
  | "start"
  | "end"
  | "center"
  | "space-around"
  | "space-between"
  | "space-evenly";

export type Gutter = number | undefined | Partial<Record<Breakpoint, number>>;

export type ResponsiveAligns = Partial<Record<Breakpoint, RowAlign>>;

export type ResponsiveJustify = Partial<Record<Breakpoint, RowJustify>>;

export interface RowColEntry {
  id: string;
  hasOrder: () => boolean;
  getOrder: () => number;
  renderCol: () => JSX.Element;
}

export interface RowContextValue {
  gutter: () => [number, number];
  wrap: () => boolean | undefined;
  hasAnyOrder?: () => boolean;
  registerCol?: (entry: RowColEntry) => () => void;
}

export interface RowProps {
  gutter?: Gutter | [Gutter, Gutter];
  align?: RowAlign | ResponsiveAligns;
  justify?: RowJustify | ResponsiveJustify;
  wrap?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export type ColSpanType = number | string;

export type ColFlexType = number | "none" | "auto" | (string & {});

export interface ColSize {
  flex?: ColFlexType;
  span?: ColSpanType;
  order?: ColSpanType;
  offset?: ColSpanType;
  push?: ColSpanType;
  pull?: ColSpanType;
}

export interface ColProps {
  flex?: ColFlexType;
  span?: ColSpanType;
  order?: ColSpanType;
  offset?: ColSpanType;
  push?: ColSpanType;
  pull?: ColSpanType;
  xs?: ColSpanType | ColSize;
  sm?: ColSpanType | ColSize;
  md?: ColSpanType | ColSize;
  lg?: ColSpanType | ColSize;
  xl?: ColSpanType | ColSize;
  xxl?: ColSpanType | ColSize;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}
