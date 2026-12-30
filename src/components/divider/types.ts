import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export type DividerOrientation = "horizontal" | "vertical";

export type DividerVariant = "dashed" | "dotted" | "solid";

export type TitlePlacement = "left" | "right" | "center" | "start" | "end";

export type DividerSemanticName = "root" | "rail" | "content";

export interface DividerSemanticClassNames {
  root?: string;
  rail?: string;
  content?: string;
}

export interface DividerSemanticStyles {
  root?: StyleProp<ViewStyle>;
  rail?: StyleProp<ViewStyle>;
  content?: StyleProp<TextStyle | ViewStyle>;
}

export type DividerClassNamesType = SemanticClassNamesType<DividerProps, DividerSemanticName>;

export type DividerStylesType = SemanticStylesType<DividerProps, DividerSemanticName, ViewStyle | TextStyle>;

export interface DividerProps {
  /** @deprecated Please use `orientation` */
  type?: DividerOrientation;
  orientation?: DividerOrientation | TitlePlacement;
  vertical?: boolean;
  titlePlacement?: TitlePlacement;
  /** @deprecated Please use `styles.content` */
  orientationMargin?: string | number;
  dashed?: boolean;
  variant?: DividerVariant;
  size?: SizeType;
  plain?: boolean;
  classes?: DividerClassNamesType;
  styles?: DividerStylesType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}
