import type { ImageAsset, JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNames, SemanticClassNamesType, SemanticStyles, SemanticStylesType } from "../_utils/semantic";

export type ImageSemanticName = "root" | "image" | "cover";

export type ImagePopupSemanticName = "root" | "mask" | "body" | "footer" | "actions" | "close";

export interface PreviewToolbarInfo {
  transform: { x: number; y: number; scale: number; rotate: number; flipX: boolean; flipY: boolean };
  current: number;
  total: number;
  actions: {
    onFlipY: () => void;
    onFlipX: () => void;
    onRotateLeft: () => void;
    onRotateRight: () => void;
    onZoomOut: () => void;
    onZoomIn: () => void;
    onReset: () => void;
    onClose: () => void;
    onActive: (offset: number) => void;
  };
}

export interface PreviewConfig {
  open?: boolean;
  /** @deprecated Use `open` instead */
  visible?: boolean;
  src?: string;
  mask?: boolean | JSX.Element;
  maskClassName?: string;
  minScale?: number;
  maxScale?: number;
  scaleStep?: number;
  zIndex?: number;
  onOpenChange?: (open: boolean, prevOpen: boolean) => void;
  /** @deprecated Use `onOpenChange` instead */
  onVisibleChange?: (visible: boolean, prevVisible: boolean) => void;
  actionsRender?: (originalNode: JSX.Element, info: PreviewToolbarInfo) => JSX.Element;
  /** @deprecated Use `actionsRender` instead */
  toolbarRender?: (originalNode: JSX.Element, info: PreviewToolbarInfo) => JSX.Element;
  countRender?: (current: number, total: number) => JSX.Element;
  imageRender?: (originalNode: JSX.Element, info: { transform: PreviewToolbarInfo["transform"]; current?: number }) => JSX.Element;
  classes?: Partial<SemanticClassNames<ImagePopupSemanticName>>;
  styles?: Partial<SemanticStyles<ImagePopupSemanticName>>;
}

export interface GroupPreviewConfig extends Omit<PreviewConfig, "onOpenChange" | "onVisibleChange"> {
  current?: number;
  onChange?: (current: number, prevCurrent: number) => void;
  onOpenChange?: (open: boolean, prevOpen: boolean, info: { current: number }) => void;
  /** @deprecated Use `onOpenChange` instead */
  onVisibleChange?: (visible: boolean, prevVisible: boolean, current: number) => void;
}

export interface ImageProps {
  src?: string | ImageAsset;
  fallback?: string | ImageAsset;
  placeholder?: JSX.Element;
  alt?: string;
  width?: number | string;
  height?: number | string;
  preview?: boolean | PreviewConfig;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  wrapperStyle?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<ImageProps, ImageSemanticName>;
  styles?: SemanticStylesType<ImageProps, ImageSemanticName>;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onError?: (e: { message: string; code?: string }) => void;
  onClick?: () => void;
  onPress?: () => void;
}

export type PreviewGroupItem = string | { src: string | ImageAsset; alt?: string };

export interface ImagePreviewGroupProps {
  items?: PreviewGroupItem[];
  preview?: boolean | GroupPreviewConfig;
  fallback?: string | ImageAsset;
  classes?: SemanticClassNamesType<ImagePreviewGroupProps, ImageSemanticName>;
  styles?: SemanticStylesType<ImagePreviewGroupProps, ImageSemanticName>;
  children?: JSX.Element;
}
