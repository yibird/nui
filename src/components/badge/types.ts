import type { JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import type { AntdPresetColorKey } from "../_utils/color";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type BadgeStatus = "success" | "processing" | "default" | "error" | "warning";

export type BadgeSemanticName = "root" | "indicator";

export interface BadgeProps {
  count?: JSX.Element;
  showZero?: boolean;
  overflowCount?: number;
  dot?: boolean;
  scrollNumberPrefixCls?: string;
  status?: BadgeStatus;
  color?: AntdPresetColorKey | (string & {});
  text?: JSX.Element;
  size?: "default" | "small" | "middle" | "medium";
  offset?: [number | string, number | string];
  title?: string | null | false;
  classes?: SemanticClassNamesType<BadgeProps, BadgeSemanticName>;
  styles?: SemanticStylesType<BadgeProps, BadgeSemanticName>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface BadgeRef {
  nativeElement?: ViewRef;
}

export type RibbonPlacement = "start" | "end";

export type RibbonSemanticName = "root" | "content" | "indicator";

export interface BadgeRibbonProps {
  text?: JSX.Element;
  color?: AntdPresetColorKey | (string & {});
  placement?: RibbonPlacement;
  classes?: SemanticClassNamesType<BadgeRibbonProps, RibbonSemanticName>;
  styles?: SemanticStylesType<BadgeRibbonProps, RibbonSemanticName>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export type RibbonProps = BadgeRibbonProps;

export interface BadgeRibbonRef {
  nativeElement?: ViewRef;
}
