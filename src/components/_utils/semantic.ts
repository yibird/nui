import type { StyleProp, ViewStyle } from "nsh";
import { isFunc } from "./is";

export type SemanticClassNames<K extends string> = Partial<Record<K, string>>;
export type SemanticStyles<K extends string, S = ViewStyle> = Partial<Record<K, StyleProp<S>>>;

export type SemanticClassNamesType<P, K extends string> =
  | SemanticClassNames<K>
  | ((info: { props: P }) => SemanticClassNames<K>);

export type SemanticStylesType<P, K extends string, S = ViewStyle> =
  | SemanticStyles<K, S>
  | ((info: { props: P }) => SemanticStyles<K, S>);

export interface SemanticProps<P = Record<string, unknown>, K extends string = string, S = ViewStyle> {
  rootClass?: string;
  classes?: SemanticClassNamesType<P, K>;
  styles?: SemanticStylesType<P, K, S>;
}

const EMPTY_OBJ = Object.freeze({});
const EMPTY_SEMANTIC = Object.freeze({ classes: EMPTY_OBJ, styles: EMPTY_OBJ });

export function resolveSemantic<P, K extends string, S = ViewStyle>(
  props: P,
  classes?: SemanticClassNamesType<P, K>,
  styles?: SemanticStylesType<P, K, S>,
): {
  classes: SemanticClassNames<K>;
  styles: SemanticStyles<K, S>;
} {
  if (!classes && !styles) {
    return EMPTY_SEMANTIC as {
      classes: SemanticClassNames<K>;
      styles: SemanticStyles<K, S>;
    };
  }
  const c = isFunc(classes) ? classes({ props }) : (classes ?? (EMPTY_OBJ as SemanticClassNames<K>));
  const s = isFunc(styles) ? styles({ props }) : (styles ?? (EMPTY_OBJ as SemanticStyles<K, S>));
  return { classes: c, styles: s };
}
