import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPresetColorKey } from "../_utils/color";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type TooltipPlacement = AntdPlacement;

export type TooltipTrigger = "hover" | "click" | "focus" | "contextMenu";

export type TooltipSemanticName = "root" | "container" | "arrow";

export type TooltipSemanticClassNames = Partial<Record<TooltipSemanticName, string>>;

export type TooltipSemanticStyles = Partial<Record<TooltipSemanticName, StyleProp<ViewStyle>>>;

export interface TooltipProps {
  title?: JSX.Element;
  overlay?: JSX.Element;
  placement?: TooltipPlacement;
  trigger?: TooltipTrigger | TooltipTrigger[];
  open?: boolean;
  defaultOpen?: boolean;
  arrow?: boolean | { pointAtCenter?: boolean };
  color?: AntdPresetColorKey | (string & {});
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  disabled?: boolean;
  zIndex?: number;
  unique?: boolean;
  destroyOnHidden?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  openClass?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TooltipProps, TooltipSemanticName>;
  styles?: SemanticStylesType<TooltipProps, TooltipSemanticName>;
  children?: JSX.Element;
}

export interface TooltipRef {
  forceAlign?: () => void;
  nativeElement?: unknown;
}
