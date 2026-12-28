import type { JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type CardType = "inner";

export type CardSize = "default" | "small" | "middle" | "medium";

export interface CardTabListType {
  key: string;
  label?: JSX.Element;
  /** @deprecated Please use `label` instead */
  tab?: JSX.Element;
  disabled?: boolean;
  icon?: JSX.Element;
}

export type CardSemanticName =
  | "root"
  | "header"
  | "body"
  | "extra"
  | "title"
  | "actions"
  | "cover";

export interface CardProps {
  title?: JSX.Element;
  extra?: JSX.Element;
  /** @deprecated Please use `variant` instead */
  bordered?: boolean;
  variant?: "borderless" | "outlined";
  /** @deprecated Please use `styles.header` instead */
  headStyle?: StyleProp<ViewStyle>;
  /** @deprecated Please use `styles.body` instead */
  bodyStyle?: StyleProp<ViewStyle>;
  loading?: boolean;
  hoverable?: boolean;
  id?: string;
  size?: CardSize;
  type?: CardType;
  cover?: JSX.Element;
  actions?: JSX.Element[];
  tabList?: CardTabListType[];
  tabBarExtraContent?: JSX.Element;
  activeTabKey?: string;
  defaultActiveTabKey?: string;
  onTabChange?: (key: string) => void;
  classes?: SemanticClassNamesType<CardProps, CardSemanticName>;
  styles?: SemanticStylesType<CardProps, CardSemanticName>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface CardRef {
  nativeElement?: ViewRef;
}

export type CardMetaSemanticName = "root" | "section" | "avatar" | "title" | "description";

export interface CardMetaProps {
  prefixCls?: string;
  avatar?: JSX.Element;
  title?: JSX.Element;
  description?: JSX.Element;
  classes?: SemanticClassNamesType<CardMetaProps, CardMetaSemanticName>;
  styles?: SemanticStylesType<CardMetaProps, CardMetaSemanticName>;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface CardMetaRef {
  nativeElement?: ViewRef;
}

export interface CardGridProps {
  prefixCls?: string;
  hoverable?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onClick?: () => void;
  onPress?: () => void;
  children?: JSX.Element;
}

export interface CardGridRef {
  nativeElement?: ViewRef;
}
