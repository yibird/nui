import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type StatisticValueType = number | string;

export type StatisticFormatter =
  | false
  | "number"
  | "countdown"
  | ((value: StatisticValueType, config?: FormatConfig) => JSX.Element);

export interface FormatConfig {
  formatter?: StatisticFormatter;
  decimalSeparator?: string;
  groupSeparator?: string;
  precision?: number;
}

export interface CountdownFormatConfig extends FormatConfig {
  format?: string;
}

export type TimerType = "countdown" | "countup";

export type StatisticSemanticName = "root" | "header" | "title" | "content" | "prefix" | "value" | "suffix";

export interface StatisticProps extends FormatConfig {
  value?: StatisticValueType;
  valueStyle?: StyleProp<TextStyle>;
  valueRender?: (node: JSX.Element) => JSX.Element;
  title?: JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  loading?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<StatisticProps, StatisticSemanticName>;
  styles?: SemanticStylesType<StatisticProps, StatisticSemanticName>;
}

export interface StatisticRef {
  nativeElement?: unknown;
}

export interface StatisticTimerProps extends Omit<StatisticProps, "value"> {
  type?: TimerType;
  value?: number | string | Date;
  format?: string;
  onFinish?: () => void;
  onChange?: (value: number) => void;
}
