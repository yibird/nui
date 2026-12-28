import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { Breakpoint } from "../_utils/responsive";
import type { SemanticClassNames, SemanticClassNamesType, SemanticStyles, SemanticStylesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export type DescriptionsSemanticName = "root" | "header" | "title" | "extra" | "label" | "content";

export type DescriptionsSpan = number | "filled" | Partial<Record<Breakpoint, number>>;

export interface DescriptionsItemProps {
  key?: string | number;
  label?: JSX.Element;
  content?: JSX.Element;
  span?: DescriptionsSpan;
  class?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  classes?: Partial<Pick<SemanticClassNames<DescriptionsSemanticName>, "label" | "content">>;
  styles?: Partial<Pick<SemanticStyles<DescriptionsSemanticName>, "label" | "content">>;
  children?: JSX.Element;
}

export type DescriptionsItemType = DescriptionsItemProps;

export interface DescriptionsRenderInfo {
  item: DescriptionsItemType & { filled?: boolean; span?: number };
  index: number;
  value: JSX.Element;
}

export interface DescriptionsProps {
  bordered?: boolean;
  size?: SizeType | "default";
  title?: JSX.Element;
  extra?: JSX.Element;
  column?: number | Partial<Record<Breakpoint, number>>;
  layout?: "horizontal" | "vertical";
  colon?: boolean;
  items?: DescriptionsItemType[];
  labelRender?: (info: DescriptionsRenderInfo) => JSX.Element;
  contentRender?: (info: DescriptionsRenderInfo) => JSX.Element;
  labelStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<DescriptionsProps, DescriptionsSemanticName>;
  styles?: SemanticStylesType<DescriptionsProps, DescriptionsSemanticName>;
  id?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}
