import type { ImageAsset, JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { Breakpoint } from "../_utils/responsive";

export type AvatarShape = "circle" | "square";

export type ScreenSizeMap = Partial<Record<Breakpoint | "xxxl", number>>;

export type AvatarSize = "small" | "middle" | "medium" | "default" | "large" | number | ScreenSizeMap;

export interface AvatarContextValue {
  size: () => AvatarSize | undefined;
  shape: () => AvatarShape | undefined;
  inGroup: () => boolean;
}

export interface AvatarProps {
  shape?: AvatarShape;
  size?: AvatarSize;
  gap?: number;
  src?: string | ImageAsset | JSX.Element;
  srcSet?: string;
  draggable?: boolean | "true" | "false";
  icon?: JSX.Element;
  alt?: string;
  crossOrigin?: "" | "anonymous" | "use-credentials";
  onError?: () => boolean | void;
  onClick?: () => void;
  onPress?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface AvatarRef {
  nativeElement?: ViewRef;
}

export interface AvatarGroupPopoverProps {
  title?: JSX.Element;
  content?: JSX.Element;
  trigger?: "hover" | "click";
  placement?: AntdPlacement;
  style?: StyleProp<ViewStyle>;
}

export interface AvatarGroupMaxConfig {
  count?: number;
  style?: StyleProp<ViewStyle>;
  popover?: AvatarGroupPopoverProps;
}

export interface AvatarGroupProps {
  prefixCls?: string;
  max?: AvatarGroupMaxConfig;
  size?: AvatarSize;
  shape?: AvatarShape;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element;
}

export interface AvatarGroupRef {
  nativeElement?: ViewRef;
}
