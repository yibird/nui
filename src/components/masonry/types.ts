import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { Breakpoint } from "../_utils/responsive";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { Gutter } from "../grid";

export type MasonryKey = string | number;

export type MasonrySemanticName = "root" | "item";

export interface MasonryItemType<T = unknown> {
  key: MasonryKey;
  column?: number;
  height?: number;
  children?: JSX.Element;
  data: T;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export interface MasonrySemanticClassNames {
  root?: string;
  item?: string;
}

export interface MasonrySemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
}

export type MasonryClassNamesType<T = unknown> = SemanticClassNamesType<MasonryProps<T>, MasonrySemanticName>;

export type MasonryStylesType<T = unknown> = SemanticStylesType<MasonryProps<T>, MasonrySemanticName, ViewStyle>;

export interface MasonryProps<T = unknown> {
  gutter?: Gutter | [Gutter, Gutter];
  items?: MasonryItemType<T>[];
  itemRender?: (itemInfo: MasonryItemType<T> & { index: number }) => JSX.Element;
  columns?: number | Partial<Record<Breakpoint, number>>;
  fresh?: boolean;
  /** Enable virtualized waterfall rendering inside a fixed-height `<Scroll>` container */
  virtual?: boolean;
  /** Viewport height required when `virtual` is enabled */
  height?: number;
  /** Vertical overscan in pixels for virtual masonry (default `Math.max(160, height * 0.5)`) */
  overscan?: number;
  /** Fallback item height when an item omits `height` and hasn't been measured yet */
  estimatedItemHeight?: number;
  classes?: MasonryClassNamesType<T>;
  styles?: MasonryStylesType<T>;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  onLayoutChange?: (sortInfo: Array<{ key: MasonryKey; column: number }>) => void;
}
