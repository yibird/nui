import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export type TabsType = "line" | "card" | "editable-card";

export type TabPosition = "top" | "right" | "bottom" | "left";

export type TabPlacement = "top" | "end" | "bottom" | "start" | "left" | "right";

export type TabsSemanticName = "root" | "item" | "indicator" | "body" | "content" | "header" | "remove";

export interface Tab {
  key: string;
  label?: JSX.Element;
  icon?: JSX.Element;
  content?: JSX.Element;
  children?: JSX.Element;
  disabled?: boolean;
  closable?: boolean;
  closeIcon?: JSX.Element;
  forceRender?: boolean;
  destroyOnHidden?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export type TabItem = Tab & Record<string, unknown>;

export interface TabPaneProps {
  tab?: JSX.Element;
  tabKey?: string;
  icon?: JSX.Element;
  disabled?: boolean;
  closable?: boolean;
  closeIcon?: JSX.Element;
  forceRender?: boolean;
  destroyOnHidden?: boolean;
  destroyInactiveTabPane?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface TabsProps<Item extends Tab = TabItem> {
  items?: Item[];
  activeKey?: string;
  defaultActiveKey?: string;
  type?: TabsType;
  size?: SizeType;
  tabPlacement?: TabPlacement;
  tabPosition?: TabPosition;
  centered?: boolean;
  hideAdd?: boolean;
  addIcon?: JSX.Element;
  removeIcon?: JSX.Element;
  tabBarGutter?: number;
  tabBarExtraContent?: JSX.Element | { left?: JSX.Element; right?: JSX.Element };
  destroyOnHidden?: boolean;
  destroyInactiveTabPane?: boolean;
  indicator?: { size?: number | ((origin: number) => number); align?: "start" | "center" | "end" };
  onChange?: (activeKey: string) => void;
  onTabClick?: (key: string) => void;
  onEdit?: (targetKey: string | "add", action: "add" | "remove") => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TabsProps<Item>, TabsSemanticName>;
  styles?: SemanticStylesType<TabsProps<Item>, TabsSemanticName>;
  children?: JSX.Element;
}

export interface TabsRef {
  nativeElement?: unknown;
}
