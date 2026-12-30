import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type ScrollAlign = "top" | "bottom" | "auto";

export type ListySemanticName = "root" | "item" | "groupHeader" | "header" | "footer" | "empty";

export interface ListyKeyScrollToConfig {
  key: string | number;
  align?: ScrollAlign;
  offset?: number;
}

export interface ListyGroupScrollToConfig {
  groupKey: string | number;
  align?: ScrollAlign;
  offset?: number;
}

export interface ListyPositionScrollToConfig {
  left?: number;
  top?: number;
}

export type ListyScrollToConfig =
  | number
  | null
  | ListyKeyScrollToConfig
  | ListyPositionScrollToConfig
  | ListyGroupScrollToConfig;

export interface ListyRef {
  scrollTo: (config?: ListyScrollToConfig) => void;
}

export interface ListyGroup<T = any> {
  key: keyof T | ((item: T) => string | number);
  title: (groupKey: string | number, items: T[]) => JSX.Element;
}

export interface ListyGridConfig {
  gutter?: number | [number, number];
  column?: number;
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  xxl?: number;
}

export interface ListyPaginationConfig {
  current?: number;
  defaultCurrent?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: (string | number)[];
  total?: number;
  align?: "start" | "center" | "end";
  size?: "small" | "default";
  simple?: boolean | { readOnly?: boolean };
  showSizeChanger?: boolean;
  showQuickJumper?: boolean | { goButton?: JSX.Element };
  showTotal?: (total: number, range: [number, number]) => JSX.Element;
  hideOnSinglePage?: boolean;
  disabled?: boolean;
  onChange?: (page: number, pageSize: number) => void;
}

export interface ListyProps<T = any> {
  /** Primary data array (`antdv-next` Listy prop) */
  items?: readonly T[];
  /** Convenience alias for `items` */
  dataSource?: readonly T[];
  /** Primary item renderer (`antdv-next` Listy prop) */
  itemRender?: (item: T, index: number) => JSX.Element;
  /** Convenience alias for `itemRender` */
  renderItem?: (item: T, index: number) => JSX.Element;
  rowKey?: keyof T | ((item: T, index: number) => string | number);
  group?: ListyGroup<T>;
  sticky?: boolean;
  virtual?: boolean;
  height?: number | string;
  estimatedItemSize?: number;
  scrollWidth?: number;
  bordered?: boolean;
  split?: boolean;
  size?: "small" | "default" | "middle" | "medium" | "large";
  rowHoverable?: boolean;
  header?: JSX.Element;
  footer?: JSX.Element;
  loading?: boolean;
  emptyText?: JSX.Element;
  grid?: ListyGridConfig;
  pagination?: false | ListyPaginationConfig;
  onScroll?: (e: { offset: { x: number; y: number } }) => void;
  ref?: ListyRef | ((api: ListyRef) => void);
  classes?: SemanticClassNamesType<ListyProps<T>, ListySemanticName>;
  styles?: SemanticStylesType<ListyProps<T>, ListySemanticName>;
  prefixCls?: string;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
}
