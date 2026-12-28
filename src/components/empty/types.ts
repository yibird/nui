import type { ImageStyle, JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type EmptySemanticName = "root" | "image" | "description" | "footer";

export interface EmptyProps {
  image?: JSX.Element;
  imageStyle?: StyleProp<ViewStyle & ImageStyle>;
  description?: JSX.Element;
  classes?: SemanticClassNamesType<EmptyProps, EmptySemanticName>;
  styles?: SemanticStylesType<EmptyProps, EmptySemanticName>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface EmptyRef {
  nativeElement?: ViewRef;
}
