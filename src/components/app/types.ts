import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { MessageInstance } from "../message/types";
import type { NotificationInstance } from "../notification/types";
import type { ModalHookAPI } from "../modal/types";

export interface AppContextValue {
  message: MessageInstance;
  notification: NotificationInstance;
  modal: ModalHookAPI;
}

export interface AppProps {
  component?: false | "div";
  class?: string;
  style?: StyleProp<ViewStyle>;
  message?: { maxCount?: number; duration?: number; top?: number };
  notification?: { maxCount?: number; placement?: string; top?: number; bottom?: number };
  children?: JSX.Element;
}

export interface AppRef {
  message: MessageInstance;
  notification: NotificationInstance;
  modal: ModalHookAPI;
}
