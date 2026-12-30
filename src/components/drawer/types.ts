import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type DrawerPlacement = "top" | "right" | "bottom" | "left";

export type DrawerSizeType = "default" | "large";

export interface PushState {
  distance: string | number;
}

export interface DrawerResizableConfig {
  onResize?: (size: number) => void;
  onResizeStart?: () => void;
  onResizeEnd?: () => void;
}

export interface DrawerSemanticClassNames {
  root?: string;
  mask?: string;
  header?: string;
  title?: string;
  extra?: string;
  section?: string;
  body?: string;
  footer?: string;
  wrapper?: string;
  dragger?: string;
  close?: string;
}

export interface DrawerSemanticStyles {
  root?: StyleProp<ViewStyle>;
  mask?: StyleProp<ViewStyle>;
  header?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  extra?: StyleProp<ViewStyle>;
  section?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
  footer?: StyleProp<ViewStyle>;
  wrapper?: StyleProp<ViewStyle>;
  dragger?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
}

export type DrawerClassNamesType = SemanticClassNamesType<DrawerProps, keyof DrawerSemanticClassNames>;

export type DrawerStylesType = DrawerSemanticStyles | ((info: { props: DrawerProps }) => DrawerSemanticStyles);

export type DrawerClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      placement?: "start" | "end";
      "aria-label"?: string;
      onClose?: () => void;
    };

export type DrawerMaskType =
  | boolean
  | {
      enabled?: boolean;
      closable?: boolean;
      blur?: boolean;
    };

export interface DrawerProps {
  open?: boolean;
  placement?: DrawerPlacement;
  title?: JSX.Element;
  extra?: JSX.Element;
  footer?: JSX.Element;
  width?: number | string;
  height?: number | string;
  size?: DrawerSizeType | number | string;
  closable?: DrawerClosableType;
  closeIcon?: JSX.Element;
  mask?: DrawerMaskType;
  /** @deprecated Please use `mask.closable` instead */
  maskClosable?: boolean;
  keyboard?: boolean;
  loading?: boolean;
  resizable?: boolean | DrawerResizableConfig;
  push?: boolean | PushState;
  zIndex?: number;
  destroyOnHidden?: boolean;
  /** @deprecated Please use `destroyOnHidden` instead */
  destroyOnClose?: boolean;
  onClose?: () => void;
  afterOpenChange?: (open: boolean) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  headerStyle?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  footerStyle?: StyleProp<ViewStyle>;
  maskStyle?: StyleProp<ViewStyle>;
  drawerStyle?: StyleProp<ViewStyle>;
  contentWrapperStyle?: StyleProp<ViewStyle>;
  classes?: DrawerClassNamesType;
  styles?: DrawerStylesType;
  children?: JSX.Element;
}

export interface DrawerPurePanelProps {
  title?: JSX.Element;
  extra?: JSX.Element;
  footer?: JSX.Element;
  closable?: DrawerClosableType;
  closeIcon?: JSX.Element;
  loading?: boolean;
  onClose?: () => void;
  headerStyle?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  footerStyle?: StyleProp<ViewStyle>;
  classes?: DrawerSemanticClassNames;
  styles?: DrawerSemanticStyles;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}
