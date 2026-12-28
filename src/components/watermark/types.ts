import type { JSX, StyleProp, ViewStyle } from "nsh";

export interface WatermarkFont {
  color?: string;
  fontSize?: number | string;
  fontWeight?: "normal" | "light" | "weight" | number;
  fontFamily?: string;
  fontStyle?: "none" | "normal" | "italic" | "oblique";
  textAlign?: "start" | "end" | "left" | "right" | "center";
}

export type WatermarkText = string;

export type WatermarkContent = string | string[];

export interface WatermarkProps {
  zIndex?: number;
  rotate?: number;
  width?: number;
  height?: number;
  image?: string;
  content?: WatermarkContent;
  font?: WatermarkFont;
  gap?: [number, number];
  offset?: [number, number];
  inherit?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface WatermarkRef {
  nativeElement?: unknown;
}
