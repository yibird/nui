import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { Breakpoint } from "../_utils/responsive";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type SiderBreakpoint = Breakpoint | "xxxl";

export type CollapseType = "clickTrigger" | "responsive";

export type SiderTheme = "light" | "dark";

export type SiderSemanticName = "root" | "body";

export interface LayoutContextValue {
  siderHook: {
    addSider: (id: string) => void;
    removeSider: (id: string) => void;
  };
}

export interface LayoutSiderContextValue {
  siderCollapsed: () => boolean;
  inSider?: boolean;
}

export interface BasicLayoutProps {
  hasSider?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export type LayoutProps = BasicLayoutProps;

export interface LayoutSiderSemanticClassNames {
  root?: string;
  body?: string;
}

export interface LayoutSiderSemanticStyles {
  root?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
}

export type LayoutSiderClassNamesType = SemanticClassNamesType<LayoutSiderProps, SiderSemanticName>;

export type LayoutSiderStylesType = SemanticStylesType<LayoutSiderProps, SiderSemanticName, ViewStyle>;

export interface LayoutSiderProps {
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapse?: (collapsed: boolean, type: CollapseType) => void;
  reverseArrow?: boolean;
  zeroWidthTriggerStyle?: StyleProp<ViewStyle>;
  trigger?: JSX.Element | null;
  width?: number | string;
  collapsedWidth?: number | string;
  breakpoint?: SiderBreakpoint;
  onBreakpoint?: (broken: boolean) => void;
  theme?: SiderTheme;
  classes?: LayoutSiderClassNamesType;
  styles?: LayoutSiderStylesType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}
