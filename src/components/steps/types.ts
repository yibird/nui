import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type StepStatus = "wait" | "process" | "finish" | "error";

export type StepsType = "default" | "navigation" | "inline" | "panel" | "dot";

export type StepsDirection = "horizontal" | "vertical";

export type StepsVariant = "filled" | "outlined";

export interface StepsSemanticClassNames {
  root?: string;
  item?: string;
  itemWrapper?: string;
  itemIcon?: string;
  itemSection?: string;
  itemHeader?: string;
  itemTitle?: string;
  itemSubtitle?: string;
  itemContent?: string;
  itemRail?: string;
}

export interface StepsSemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  itemWrapper?: StyleProp<ViewStyle>;
  itemIcon?: StyleProp<ViewStyle>;
  itemSection?: StyleProp<ViewStyle>;
  itemHeader?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  itemSubtitle?: StyleProp<ViewStyle>;
  itemContent?: StyleProp<ViewStyle>;
  itemRail?: StyleProp<ViewStyle>;
}

export type StepsClassNamesType = SemanticClassNamesType<StepsProps, keyof StepsSemanticClassNames>;

export type StepsStylesType = SemanticStylesType<StepsProps, keyof StepsSemanticStyles>;

export interface StepItem {
  key?: string | number;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<StepsSemanticClassNames>;
  styles?: Partial<StepsSemanticStyles>;
  /** @deprecated Please use `content` instead */
  description?: JSX.Element;
  content?: JSX.Element;
  icon?: JSX.Element;
  onClick?: () => void;
  onPress?: () => void;
  status?: StepStatus;
  disabled?: boolean;
  title?: JSX.Element;
  subTitle?: JSX.Element;
}

export type ProgressDotRender = (params: {
  iconDot: JSX.Element;
  info: {
    index: number;
    status: StepStatus;
    title: JSX.Element;
    description: JSX.Element;
    content: JSX.Element;
  };
}) => JSX.Element;

export type IconRenderType = (params: {
  oriNode: JSX.Element;
  info: {
    index: number;
    active: boolean;
    item: StepItem;
    status: StepStatus;
  };
}) => JSX.Element;

export interface StepsEmits {
  change: (current: number) => void;
}

export interface StepsEmitsProps {
  onChange?: StepsEmits["change"];
}

export interface BaseStepsProps {
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: StepsClassNamesType;
  styles?: StepsStylesType;
  variant?: StepsVariant;
  size?: "small" | "medium" | "middle" | "default";
  type?: StepsType;
  /** @deprecated Please use `orientation` instead */
  direction?: StepsDirection;
  orientation?: StepsDirection;
  /** @deprecated Please use `titlePlacement` instead */
  labelPlacement?: StepsDirection;
  titlePlacement?: StepsDirection;
  /** @deprecated Please use `type="dot"` and `iconRender` instead */
  progressDot?: boolean | ProgressDotRender;
  /** Convenience alias for `progressDot` / `type="dot"` */
  dot?: boolean | ProgressDotRender;
  responsive?: boolean;
  ellipsis?: boolean;
  maxCount?: number;
  offset?: number;
  current?: number;
  initial?: number;
  items?: StepItem[];
  percent?: number;
  status?: StepStatus;
  iconRender?: IconRenderType;
}

export interface StepsProps extends BaseStepsProps, StepsEmitsProps {
  prefixCls?: string;
}
