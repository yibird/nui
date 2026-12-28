import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type SplitterOrientation = "horizontal" | "vertical";

export type SplitterSemanticName = "root" | "panel" | "dragger";

export interface SplitterCollapsibleConfig {
  start?: boolean;
  end?: boolean;
  showCollapsibleIcon?: boolean | "auto";
}

export interface SplitterPanelProps {
  min?: number | string;
  max?: number | string;
  size?: number | string;
  defaultSize?: number | string;
  collapsible?: boolean | SplitterCollapsibleConfig;
  resizable?: boolean;
  destroyOnHidden?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export type PanelProps = SplitterPanelProps;

export interface SplitterProps {
  /** @deprecated Please use `orientation` */
  layout?: SplitterOrientation;
  orientation?: SplitterOrientation;
  vertical?: boolean;
  lazy?: boolean;
  destroyOnHidden?: boolean;
  draggerIcon?: JSX.Element;
  collapsible?: {
    motion?: boolean;
    icon?: {
      start?: JSX.Element;
      end?: JSX.Element;
    };
  };
  classes?: SemanticClassNamesType<SplitterProps, SplitterSemanticName>;
  styles?: SemanticStylesType<SplitterProps, SplitterSemanticName, ViewStyle>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onResizeStart?: (sizes: number[]) => void;
  onResize?: (sizes: number[]) => void;
  onResizeEnd?: (sizes: number[]) => void;
  onCollapse?: (collapsed: boolean[], sizes: number[]) => void;
  onDraggerDoubleClick?: (index: number) => void;
  children?: JSX.Element;
}

export interface SplitterContextValue {
  orientation: () => SplitterOrientation;
  lazy: () => boolean;
  lazyOffset: () => number;
  destroyOnHidden: () => boolean;
  isAnimatingCollapse: () => boolean;
  panelClass: () => string | undefined;
  panelStyle: () => StyleProp<ViewStyle> | undefined;
  draggerClass: () => string | undefined;
  draggerStyle: () => StyleProp<ViewStyle> | undefined;
  register: (id: string, getProps: () => SplitterPanelProps) => () => void;
  getIndex: (id: string) => number;
  getPanelSize: (id: string) => number | undefined;
  startDrag: (barIndex: number) => void;
  updateDrag: (barIndex: number, delta: number) => void;
  endDrag: (barIndex: number, delta: number) => void;
  resetBar: (barIndex: number) => void;
  isDraggingBar: (barIndex: number) => boolean;
  toggleCollapse: (panelIndex: number) => void;
  isPanelCollapsed: (panelIndex: number) => boolean;
  getPanelCollapsible: (panelIndex: number) => {
    start: boolean;
    end: boolean;
    showCollapsibleIcon: boolean | "auto";
  };
  isBarResizable: (barIndex: number) => boolean;
  draggerIcon: () => JSX.Element | undefined;
  collapsibleIcon: () => { start?: JSX.Element; end?: JSX.Element } | undefined;
}
