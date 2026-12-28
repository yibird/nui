import type { Canvas } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export interface SpinSemanticClassNames {
  root?: string;
  section?: string;
  indicator?: string;
  description?: string;
  container?: string;
  /** @deprecated Please use `description` instead */
  tip?: string;
  /** @deprecated Please use `root` instead */
  mask?: string;
}

export interface SpinSemanticStyles {
  root?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  indicator?: StyleProp<ViewStyle>;
  description?: StyleProp<TextStyle>;
  container?: StyleProp<ViewStyle>;
  /** @deprecated Please use `description` instead */
  tip?: StyleProp<TextStyle>;
  /** @deprecated Please use `root` instead */
  mask?: StyleProp<ViewStyle>;
}

export type SpinClassNamesType = SemanticClassNamesType<SpinProps, keyof SpinSemanticClassNames>;

export type SpinStylesType = SpinSemanticStyles | ((info: { props: SpinProps }) => SpinSemanticStyles);

export interface SpinProps {
  /** Whether Spin is spinning */
  spinning?: boolean;
  /** Size of Spin */
  size?: SizeType | "default";
  /** @deprecated Please use `description` instead */
  tip?: JSX.Element;
  /** Customize description content */
  description?: JSX.Element;
  /** Specifies a delay in milliseconds for loading state */
  delay?: number;
  /** @deprecated Please use `classes.root` instead */
  wrapperClassName?: string;
  /** Custom spinning indicator */
  indicator?: JSX.Element;
  /** Display a full-screen backdrop with the Spin component */
  fullscreen?: boolean;
  /** Progress percentage (0-100) or `"auto"` for a Canvas progress ring */
  percent?: number | "auto";
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SpinClassNamesType;
  styles?: SpinStylesType;
  children?: JSX.Element;
}
