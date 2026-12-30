import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";
import type { ValidateStatus } from "../form/context";

export type CascaderCheckedStrategy = "SHOW_PARENT" | "SHOW_CHILD";
export type CascaderValueItem = string | number;
export type CascaderSingleValue = CascaderValueItem[];
export type CascaderMultipleValue = CascaderSingleValue[];
export type CascaderValue = CascaderSingleValue | CascaderMultipleValue;

export interface CascaderFieldNames {
  label?: string;
  value?: string;
  children?: string;
}

export interface CascaderOption {
  value?: CascaderValueItem;
  label?: JSX.Element;
  children?: CascaderOption[];
  disabled?: boolean;
  isLeaf?: boolean;
  loading?: boolean;
  [key: string]: unknown;
}

export interface CascaderSearchConfig {
  filter?: (inputValue: string, path: CascaderOption[], fieldNames: Required<CascaderFieldNames>) => boolean;
  limit?: number | false;
  render?: (info: {
    inputValue: string;
    path: CascaderOption[];
    fieldNames: Required<CascaderFieldNames>;
  }) => JSX.Element;
}

export type CascaderSemanticName =
  | "root"
  | "prefix"
  | "suffix"
  | "input"
  | "placeholder"
  | "content"
  | "item"
  | "itemContent"
  | "itemRemove"
  | "clear";

export interface CascaderBaseProps {
  options?: CascaderOption[];
  fieldNames?: CascaderFieldNames;
  value?: CascaderValue;
  defaultValue?: CascaderValue;
  multiple?: boolean;
  changeOnSelect?: boolean;
  expandTrigger?: "click" | "hover";
  showCheckedStrategy?: CascaderCheckedStrategy;
  disabled?: boolean;
  loadData?: (selectedOptions: CascaderOption[]) => void | Promise<void>;
  notFoundContent?: JSX.Element;
  optionRender?: (option: CascaderOption) => JSX.Element;
  expandIcon?: JSX.Element;
  loadingIcon?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onChange?: (
    value: CascaderValue,
    selectedOptions: CascaderOption[] | CascaderOption[][],
  ) => void;
}

export interface CascaderPanelProps extends CascaderBaseProps {}

export interface CascaderProps extends CascaderBaseProps {
  showSearch?: boolean | CascaderSearchConfig;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placeholder?: string;
  displayRender?: (labels: string[], selectedOptions: CascaderOption[]) => JSX.Element;
  placement?: AntdPlacement;
  maxTagCount?: number | "responsive";
  maxTagPlaceholder?: JSX.Element | ((omittedValues: CascaderSingleValue[]) => JSX.Element);
  tagRender?: (info: {
    label: JSX.Element;
    value: CascaderSingleValue;
    disabled: boolean;
    closable: boolean;
    onClose: () => void;
  }) => JSX.Element;
  open?: boolean;
  defaultOpen?: boolean;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  prefix?: JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  popupStyle?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<CascaderProps, CascaderSemanticName>;
  styles?: SemanticStylesType<CascaderProps, CascaderSemanticName, ViewStyle>;
  onSearch?: (search: string) => void;
  onClear?: () => void;
  onOpenChange?: (open: boolean) => void;
  onDropdownVisibleChange?: (open: boolean) => void;
  onPopupVisibleChange?: (open: boolean) => void;
}
