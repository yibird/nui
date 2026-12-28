import type { JSX, StyleProp, ViewRef, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { Locale } from "../../locale";

export type TourLocale = Locale["Tour"];

export type TourSemanticName =
  | "root"
  | "cover"
  | "mask"
  | "section"
  | "footer"
  | "actions"
  | "indicator"
  | "indicators"
  | "header"
  | "title"
  | "description"
  | "close";

export interface TourButtonProps {
  children?: JSX.Element;
  onClick?: () => void;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export interface TourStepItem {
  target?: ViewRef | (() => ViewRef | null | undefined) | null;
  title?: JSX.Element;
  description?: JSX.Element;
  cover?: JSX.Element;
  placement?: AntdPlacement;
  type?: "default" | "primary";
  mask?: boolean | { color?: string; style?: StyleProp<ViewStyle> };
  arrow?: boolean | { pointAtCenter?: boolean };
  closable?: boolean;
  closeIcon?: JSX.Element;
  nextButtonProps?: TourButtonProps;
  prevButtonProps?: TourButtonProps;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<Record<TourSemanticName, string>>;
  styles?: Partial<Record<TourSemanticName, StyleProp<ViewStyle>>>;
}

export type TourStepProps = TourStepItem;

export interface TourProps {
  open?: boolean;
  current?: number;
  defaultCurrent?: number;
  steps?: TourStepItem[];
  type?: "default" | "primary";
  placement?: AntdPlacement;
  mask?: boolean | { color?: string; style?: StyleProp<ViewStyle> };
  arrow?: boolean | { pointAtCenter?: boolean };
  closable?: boolean;
  closeIcon?: JSX.Element;
  disabledInteraction?: boolean;
  gap?: { offset?: number | [number, number]; radius?: number };
  zIndex?: number;
  indicatorsRender?: (current: number, total: number) => JSX.Element;
  actionsRender?: (originNode: JSX.Element, info: { current: number; total: number }) => JSX.Element;
  onChange?: (current: number) => void;
  onClose?: (current: number) => void;
  onFinish?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TourProps, TourSemanticName>;
  styles?: SemanticStylesType<TourProps, TourSemanticName>;
}
