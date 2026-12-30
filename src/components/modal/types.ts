import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { SemanticClassNamesType } from "../_utils/semantic";

export type ModalButtonType = "primary" | "default" | "dashed" | "link" | "text" | "danger";

export interface ModalActionButtonProps {
  type?: ModalButtonType;
  size?: "small" | "middle" | "large";
  ghost?: boolean;
  shape?: "default" | "circle" | "round";
  icon?: JSX.Element;
  disabled?: boolean;
  danger?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  class?: string;
}

export interface ModalSemanticClassNames {
  root?: string;
  header?: string;
  body?: string;
  footer?: string;
  container?: string;
  title?: string;
  wrapper?: string;
  mask?: string;
  close?: string;
}

export interface ModalSemanticStyles {
  root?: StyleProp<ViewStyle>;
  header?: StyleProp<ViewStyle>;
  body?: StyleProp<ViewStyle>;
  footer?: StyleProp<ViewStyle>;
  container?: StyleProp<ViewStyle>;
  title?: StyleProp<TextStyle>;
  wrapper?: StyleProp<ViewStyle>;
  mask?: StyleProp<ViewStyle>;
  close?: StyleProp<ViewStyle>;
}

export type ModalClassNamesType = SemanticClassNamesType<ModalProps, keyof ModalSemanticClassNames>;

export type ModalStylesType = ModalSemanticStyles | ((info: { props: ModalProps }) => ModalSemanticStyles);

export type ModalClosableType =
  | boolean
  | {
      closeIcon?: JSX.Element;
      disabled?: boolean;
      "aria-label"?: string;
      onClose?: () => void;
      afterClose?: () => void;
    };

export type ModalMaskType =
  | boolean
  | {
      enabled?: boolean;
      closable?: boolean;
      blur?: boolean;
    };

export interface ModalFooterExtra {
  OkBtn: () => JSX.Element;
  CancelBtn: () => JSX.Element;
}

export type ModalFooterType =
  | JSX.Element
  | false
  | null
  | ((params: { originNode: JSX.Element; extra: ModalFooterExtra }) => JSX.Element);

export interface ModalProps {
  open?: boolean;
  confirmLoading?: boolean;
  title?: JSX.Element;
  width?: string | number | Record<string, string | number>;
  centered?: boolean;
  closable?: ModalClosableType;
  closeIcon?: JSX.Element;
  mask?: ModalMaskType;
  /** @deprecated Please use `mask.closable` instead */
  maskClosable?: boolean;
  keyboard?: boolean;
  okText?: JSX.Element;
  cancelText?: JSX.Element;
  okType?: ModalButtonType;
  okButtonProps?: ModalActionButtonProps;
  cancelButtonProps?: ModalActionButtonProps;
  footer?: ModalFooterType;
  loading?: boolean;
  zIndex?: number;
  destroyOnHidden?: boolean;
  /** @deprecated Please use `destroyOnHidden` instead */
  destroyOnClose?: boolean;
  onOk?: () => void;
  onCancel?: () => void;
  afterClose?: () => void;
  afterOpenChange?: (open: boolean) => void;
  modalRender?: (node: JSX.Element) => JSX.Element;
  class?: string;
  rootClass?: string;
  wrapClassName?: string;
  style?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  maskStyle?: StyleProp<ViewStyle>;
  classes?: ModalClassNamesType;
  styles?: ModalStylesType;
  children?: JSX.Element;
}

export interface ModalFuncProps {
  class?: string;
  rootClass?: string;
  wrapClassName?: string;
  open?: boolean;
  title?: JSX.Element;
  content?: JSX.Element;
  onOk?: () => unknown;
  onCancel?: () => unknown;
  afterClose?: () => void;
  okButtonProps?: ModalActionButtonProps;
  cancelButtonProps?: ModalActionButtonProps;
  centered?: boolean;
  width?: string | number;
  okText?: JSX.Element;
  okType?: ModalButtonType;
  cancelText?: JSX.Element;
  icon?: JSX.Element;
  mask?: ModalMaskType;
  maskClosable?: boolean;
  zIndex?: number;
  okCancel?: boolean;
  style?: StyleProp<ViewStyle>;
  bodyStyle?: StyleProp<ViewStyle>;
  maskStyle?: StyleProp<ViewStyle>;
  type?: "info" | "success" | "error" | "warn" | "warning" | "confirm";
  keyboard?: boolean;
  closable?: ModalClosableType;
  closeIcon?: JSX.Element;
  footer?: ModalFooterType;
  classes?: ModalClassNamesType;
  styles?: ModalStylesType;
}

export interface ModalFuncHandle extends PromiseLike<boolean> {
  destroy: () => void;
  update: (next: ModalFuncProps | ((prev: ModalFuncProps) => ModalFuncProps)) => void;
}

export interface ModalHookAPI {
  info: (config: ModalFuncProps) => ModalFuncHandle;
  success: (config: ModalFuncProps) => ModalFuncHandle;
  error: (config: ModalFuncProps) => ModalFuncHandle;
  warning: (config: ModalFuncProps) => ModalFuncHandle;
  warn: (config: ModalFuncProps) => ModalFuncHandle;
  confirm: (config: ModalFuncProps) => ModalFuncHandle;
}
