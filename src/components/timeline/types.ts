import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type TimelineColor = "blue" | "red" | "green" | "gray" | (string & {});

export type ItemPlacement = "start" | "end";

export type ItemPosition = "left" | "right" | "start" | "end";

export type TimelineMode = ItemPosition | "alternate";

export type TimelineVariant = "outlined" | "filled";

export type TimelineSemanticName =
  | "root"
  | "item"
  | "itemIcon"
  | "itemRail"
  | "itemContent"
  | "itemTitle"
  | "itemHeader";

export interface TimelineItemType {
  color?: TimelineColor;
  class?: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<Record<TimelineSemanticName, string>>;
  styles?: Partial<Record<TimelineSemanticName, StyleProp<ViewStyle>>>;
  placement?: ItemPlacement;
  position?: ItemPosition;
  loading?: boolean;
  key?: string | number;
  title?: JSX.Element;
  content?: JSX.Element;
  label?: JSX.Element;
  children?: JSX.Element;
  icon?: JSX.Element;
  dot?: JSX.Element;
}

export interface TimelineItemProps extends Omit<TimelineItemType, "className" | "class" | "style" | "classes" | "styles" | "key"> {}

export interface TimelineProps {
  pending?: JSX.Element;
  pendingDot?: JSX.Element;
  reverse?: boolean;
  mode?: TimelineMode;
  items?: TimelineItemType[];
  dotRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  labelRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  contentRender?: (params: { item: TimelineItemType; index: number }) => JSX.Element;
  orientation?: "horizontal" | "vertical";
  direction?: "horizontal" | "vertical";
  variant?: TimelineVariant;
  titleSpan?: string | number;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TimelineProps, TimelineSemanticName>;
  styles?: SemanticStylesType<TimelineProps, TimelineSemanticName>;
  children?: JSX.Element;
}
