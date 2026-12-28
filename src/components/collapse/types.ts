import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNames, SemanticClassNamesType, SemanticStyles, SemanticStylesType } from "../_utils/semantic";
import type { SizeType } from "../config-provider";

export type CollapsibleType = "header" | "icon" | "disabled";

export type ExpandIconPlacement = "start" | "end";

export type CollapseSemanticName = "root" | "header" | "title" | "body" | "icon";

export interface CollapsePanelInfo {
  isActive?: boolean;
  header?: JSX.Element;
  showArrow?: boolean;
  forceRender?: boolean;
  extra?: JSX.Element;
  collapsible?: CollapsibleType;
}

export interface CollapseItemType {
  key?: string | number;
  label?: JSX.Element;
  children?: JSX.Element;
  content?: JSX.Element;
  extra?: JSX.Element;
  showArrow?: boolean;
  collapsible?: CollapsibleType;
  forceRender?: boolean;
  headerClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<SemanticClassNames<CollapseSemanticName>>;
  styles?: Partial<SemanticStyles<CollapseSemanticName>>;
}

export interface CollapseProps {
  activeKey?: Array<string | number> | string | number;
  defaultActiveKey?: Array<string | number> | string | number;
  accordion?: boolean;
  destroyOnHidden?: boolean;
  bordered?: boolean;
  ghost?: boolean;
  collapsible?: CollapsibleType;
  expandIcon?: (panelProps: CollapsePanelInfo) => JSX.Element;
  expandIconPlacement?: ExpandIconPlacement;
  /** @deprecated Alias for `expandIconPlacement` */
  expandIconPosition?: ExpandIconPlacement;
  size?: SizeType;
  items?: CollapseItemType[];
  labelRender?: (params: { item: CollapseItemType; index: number }) => JSX.Element;
  contentRender?: (params: { item: CollapseItemType; index: number }) => JSX.Element;
  onChange?: (keys: string[]) => void;
  classes?: SemanticClassNamesType<CollapseProps, CollapseSemanticName>;
  styles?: SemanticStylesType<CollapseProps, CollapseSemanticName>;
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface CollapsePanelProps {
  key?: string | number;
  panelKey?: string | number;
  itemKey?: string | number;
  id?: string;
  header?: JSX.Element;
  showArrow?: boolean;
  forceRender?: boolean;
  extra?: JSX.Element;
  collapsible?: CollapsibleType;
  classes?: Partial<SemanticClassNames<CollapseSemanticName>>;
  styles?: Partial<SemanticStyles<CollapseSemanticName>>;
  prefixCls?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}
