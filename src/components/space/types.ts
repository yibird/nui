import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";

export type SpaceSize = SizeType | number;

export type SpaceOrientation = "horizontal" | "vertical";

export type SpaceAlign = "start" | "end" | "center" | "baseline" | "stretch";

export type SpaceSemanticName = "root" | "item" | "separator";

export interface SpaceSemanticClassNames {
  root?: string;
  item?: string;
  separator?: string;
}

export interface SpaceSemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  separator?: StyleProp<ViewStyle>;
}

export type SpaceClassNamesType = SemanticClassNamesType<SpaceProps, SpaceSemanticName>;

export type SpaceStylesType = SemanticStylesType<SpaceProps, SpaceSemanticName, ViewStyle>;

export interface SpaceProps {
  size?: SpaceSize | [SpaceSize, SpaceSize];
  /** @deprecated Please use `orientation` instead */
  direction?: SpaceOrientation;
  orientation?: SpaceOrientation;
  vertical?: boolean;
  align?: SpaceAlign;
  /** @deprecated Please use `separator` instead */
  split?: JSX.Element;
  separator?: JSX.Element;
  wrap?: boolean;
  compact?: boolean;
  classes?: SpaceClassNamesType;
  styles?: SpaceStylesType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export interface SpaceCompactProps {
  size?: SizeType;
  /** @deprecated Please use `orientation` instead */
  direction?: SpaceOrientation;
  orientation?: SpaceOrientation;
  vertical?: boolean;
  block?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export interface SpaceAddonProps {
  variant?: VariantType;
  disabled?: boolean;
  status?: "error" | "warning";
  size?: SizeType;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}
