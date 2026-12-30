import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { PaginationLocale as BasePaginationLocale } from "../../locale/interface";

export type PaginationLocale = Partial<BasePaginationLocale>;

export type PaginationPosition = "top" | "bottom" | "both";

export type PaginationSize = "default" | "small" | "medium" | "middle" | "large";

export interface PaginationOnChangeInfo {
  type?: "page" | "prev" | "next" | "jump-prev" | "jump-next" | "page-size" | "quick-jumper";
}

export interface PaginationSemanticClassNames {
  root?: string;
  item?: string;
}

export interface PaginationSemanticStyles {
  root?: StyleProp<ViewStyle>;
  item?: StyleProp<ViewStyle>;
}

export type PaginationClassNamesType = SemanticClassNamesType<PaginationProps, keyof PaginationSemanticClassNames>;

export type PaginationStylesType = SemanticStylesType<PaginationProps, keyof PaginationSemanticStyles>;

export type ItemRenderFn = (
  page: number,
  type: "page" | "prev" | "next" | "jump-prev" | "jump-next",
  originalElement: JSX.Element,
) => JSX.Element;

export interface PaginationSizeChangerProps {
  value: number;
  disabled: boolean;
  onChange?: (value: number) => void;
  class?: string;
}

export interface PaginationEmits {
  change: (page: number, pageSize: number, info?: PaginationOnChangeInfo) => void;
  showSizeChange: (current: number, size: number) => void;
}

export interface PaginationEmitsProps {
  onChange?: PaginationEmits["change"];
  onShowSizeChange?: PaginationEmits["showSizeChange"];
}

export interface PaginationProps extends PaginationEmitsProps {
  prefixCls?: string;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: PaginationClassNamesType;
  styles?: PaginationStylesType;
  current?: number;
  defaultCurrent?: number;
  total?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: (string | number)[];
  showSizeChanger?: boolean | Record<string, unknown>;
  totalBoundaryShowSizeChanger?: number;
  showQuickJumper?: boolean | { goButton?: JSX.Element };
  showTotal?: (total: number, range: [number, number]) => JSX.Element;
  showLessItems?: boolean;
  simple?: boolean | { readOnly?: boolean };
  size?: PaginationSize;
  disabled?: boolean;
  hideOnSinglePage?: boolean;
  align?: "start" | "center" | "end";
  showTitle?: boolean;
  responsive?: boolean;
  itemRender?: ItemRenderFn;
  prevIcon?: JSX.Element;
  nextIcon?: JSX.Element;
  jumpPrevIcon?: JSX.Element;
  jumpNextIcon?: JSX.Element;
  locale?: PaginationLocale;
}

export type PaginationConfig = Omit<PaginationProps, "rootClass"> & {
  position?: PaginationPosition;
};

export type InternalPaginationProps = PaginationProps;
