import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { AffixProps } from "../affix";

export type AnchorDirection = "vertical" | "horizontal";

export type AnchorContainer = unknown;

export interface AnchorClickEvent {
  preventDefault: () => void;
}

export interface AnchorLinkInfo {
  title: JSX.Element;
  href: string;
}

export interface AnchorLinkBaseProps {
  href: string;
  target?: string;
  title?: JSX.Element;
  replace?: boolean;
  /** Per-link scroll offset falling back to Anchor.targetOffset / offsetTop */
  targetOffset?: number;
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface AnchorLinkEmits {
  click: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
}

export interface AnchorLinkEmitsProps {
  onClick?: AnchorLinkEmits["click"];
}

export interface AnchorLinkProps extends AnchorLinkBaseProps, AnchorLinkEmitsProps {
  depth?: number;
}

export interface AnchorLinkItemProps extends Omit<AnchorLinkBaseProps, "children"> {
  key: string | number;
  children?: AnchorLinkItemProps[];
}

export interface AnchorSemanticClassNames {
  root?: string;
  item?: string;
  itemTitle?: string;
  indicator?: string;
}

export interface AnchorSemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
  itemTitle?: StyleProp<ViewStyle>;
  indicator?: StyleProp<ViewStyle>;
}

export type AnchorClassNamesType = SemanticClassNamesType<AnchorProps, keyof AnchorSemanticClassNames>;

export type AnchorStylesType = SemanticStylesType<AnchorProps, keyof AnchorSemanticStyles>;

export interface AnchorEmits {
  click: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
  change: (currentActiveLink: string) => void;
}

export interface AnchorEmitsProps {
  onClick?: AnchorEmits["click"];
  onChange?: AnchorEmits["change"];
}

export interface AnchorProps extends AnchorEmitsProps {
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: AnchorClassNamesType;
  styles?: AnchorStylesType;
  offsetTop?: number;
  bounds?: number;
  affix?: boolean | Omit<AffixProps, "offsetTop" | "target">;
  showInkInFixed?: boolean;
  getContainer?: () => AnchorContainer;
  getCurrentAnchor?: (activeLink: string) => string;
  targetOffset?: number;
  items?: AnchorLinkItemProps[];
  direction?: AnchorDirection;
  replace?: boolean;
  children?: JSX.Element;
}

export interface AntAnchor {
  registerLink: (link: string, targetOffset?: number) => void;
  unregisterLink: (link: string) => void;
  activeLink: string | null;
  scrollTo: (link: string, linkTargetOffset?: number) => void;
  onClick: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
  direction: AnchorDirection;
}

export interface AnchorContextType {
  prefixCls: () => string;
  activeLink: () => string;
  direction: () => AnchorDirection;
  classes: () => AnchorSemanticClassNames;
  styles: () => AnchorSemanticStyles;
  registerLink: (link: string, targetOffset?: number) => void;
  unregisterLink: (link: string) => void;
  scrollTo: (link: string, linkTargetOffset?: number) => void;
  onClick: (e: AnchorClickEvent, link: AnchorLinkInfo) => void;
  reportLayout: (href: string, rect: { x: number; y: number; width: number; height: number }) => void;
  depth: number;
  parentY?: () => number;
}
