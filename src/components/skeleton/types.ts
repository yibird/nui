import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export interface SkeletonSemanticClassNames {
  root?: string;
  header?: string;
  section?: string;
  avatar?: string;
  title?: string;
  paragraph?: string;
}

export interface SkeletonSemanticStyles {
  root?: StyleProp<ViewStyle>;
  header?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  avatar?: StyleProp<ViewStyle>;
  title?: StyleProp<ViewStyle>;
  paragraph?: StyleProp<ViewStyle>;
}

export type SkeletonClassNamesType = SemanticClassNamesType<SkeletonProps, keyof SkeletonSemanticClassNames>;

export type SkeletonStylesType = SkeletonSemanticStyles | ((info: { props: SkeletonProps }) => SkeletonSemanticStyles);

export interface SkeletonElementSemanticClassNames {
  root?: string;
  content?: string;
}

export interface SkeletonElementSemanticStyles {
  root?: StyleProp<ViewStyle>;
  content?: StyleProp<ViewStyle>;
}

export interface SkeletonElementProps {
  size?: SizeType | number | "default";
  shape?: "circle" | "square" | "round" | "default";
  active?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SkeletonElementSemanticClassNames;
  styles?: SkeletonElementSemanticStyles;
}

export interface SkeletonAvatarProps extends Omit<SkeletonElementProps, "shape"> {
  shape?: "circle" | "square";
}

export interface SkeletonButtonProps extends Omit<SkeletonElementProps, "size"> {
  size?: SizeType | "default";
  block?: boolean;
}

export interface SkeletonInputProps extends Omit<SkeletonElementProps, "size" | "shape"> {
  size?: SizeType | "default";
  block?: boolean;
}

export interface SkeletonNodeProps extends Omit<SkeletonElementProps, "size" | "shape"> {
  fullSize?: boolean;
  children?: JSX.Element;
}

export interface SkeletonImageProps extends Omit<SkeletonNodeProps, "children"> {}

export interface SkeletonTitleProps {
  width?: number | string;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface SkeletonParagraphProps {
  rows?: number;
  width?: number | string | Array<number | string>;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface SkeletonProps {
  active?: boolean;
  loading?: boolean;
  avatar?: Omit<SkeletonAvatarProps, "active"> | boolean;
  title?: SkeletonTitleProps | boolean;
  paragraph?: SkeletonParagraphProps | boolean;
  round?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SkeletonClassNamesType;
  styles?: SkeletonStylesType;
  children?: JSX.Element;
}
