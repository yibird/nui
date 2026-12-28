import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type ExceptionStatusType = 403 | 404 | 500 | "403" | "404" | "500";

export type ResultStatusType = ExceptionStatusType | "success" | "error" | "info" | "warning";

export interface ResultSemanticClassNames {
  root?: string;
  title?: string;
  subTitle?: string;
  body?: string;
  extra?: string;
  icon?: string;
}

export interface ResultSemanticStyles {
  root?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  subTitle?: StyleProp<TextStyle>;
  body?: StyleProp<ViewStyle>;
  extra?: StyleProp<ViewStyle>;
  icon?: StyleProp<ViewStyle>;
}

export type ResultClassNamesType = SemanticClassNamesType<ResultProps, keyof ResultSemanticClassNames>;

export type ResultStylesType = ResultSemanticStyles | ((info: { props: ResultProps }) => ResultSemanticStyles);

export interface ResultProps {
  icon?: JSX.Element;
  status?: ResultStatusType;
  title?: JSX.Element;
  subTitle?: JSX.Element;
  extra?: JSX.Element;
  children?: JSX.Element;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: ResultClassNamesType;
  styles?: ResultStylesType;
}
