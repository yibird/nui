import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPresetColorKey } from "../_utils/color";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type PopoverSemanticName = "root" | "container" | "arrow" | "title" | "content";

export type PopoverSemanticClassNames = Partial<Record<PopoverSemanticName, string>>;

export type PopoverSemanticStyles = Partial<Record<PopoverSemanticName, StyleProp<ViewStyle>>>;

export type PopoverTrigger = "hover" | "click" | "focus" | "contextMenu";

export interface PopoverProps {
  title?: JSX.Element;
  content?: JSX.Element;
  placement?: AntdPlacement;
  trigger?: PopoverTrigger | PopoverTrigger[];
  open?: boolean;
  defaultOpen?: boolean;
  arrow?: boolean | { pointAtCenter?: boolean };
  color?: AntdPresetColorKey | (string & {});
  mouseEnterDelay?: number;
  mouseLeaveDelay?: number;
  disabled?: boolean;
  zIndex?: number;
  destroyOnHidden?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<PopoverProps, PopoverSemanticName>;
  styles?: SemanticStylesType<PopoverProps, PopoverSemanticName>;
  children?: JSX.Element;
}

export interface PopoverRef {
  forceAlign?: () => void;
  nativeElement?: unknown;
}
