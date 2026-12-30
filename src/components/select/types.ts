import type { InputStyle, JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";

export type RawValue = string | number;

export interface LabeledValue {
  key?: string;
  value: RawValue;
  label: JSX.Element;
}

export type SelectValue = RawValue | RawValue[] | LabeledValue | LabeledValue[] | undefined;

export interface SelectOptionItem {
  value?: RawValue;
  label?: JSX.Element;
  disabled?: boolean;
  options?: SelectOptionItem[];
  title?: string;
  [key: string]: unknown;
}

export interface SelectFieldNames {
  label?: string;
  value?: string;
  options?: string;
}

export interface SelectSearchConfig {
  searchValue?: string;
  optionFilterProp?: string | string[];
  filterOption?: boolean | ((input: string, option: SelectOptionItem) => boolean);
  filterSort?: (optionA: SelectOptionItem, optionB: SelectOptionItem, info: { searchValue: string }) => number;
  onSearch?: (value: string) => void;
}

export interface SelectTagRenderProps {
  label: JSX.Element;
  value: RawValue;
  disabled: boolean;
  closable: boolean;
  onClose: () => void;
}

export type SelectSemanticName =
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

export interface SelectProps {
  mode?: "multiple" | "tags";
  value?: SelectValue;
  defaultValue?: SelectValue;
  options?: SelectOptionItem[];
  fieldNames?: SelectFieldNames;
  showSearch?: boolean | SelectSearchConfig;
  defaultActiveFirstOption?: boolean;
  optionFilterProp?: string | string[];
  filterOption?: boolean | ((input: string, option: SelectOptionItem) => boolean);
  filterSort?: (optionA: SelectOptionItem, optionB: SelectOptionItem, info: { searchValue: string }) => number;
  tokenSeparators?: string[];
  maxCount?: number;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  loading?: boolean;
  disabled?: boolean;
  size?: SizeType;
  variant?: VariantType;
  bordered?: boolean;
  status?: "" | "warning" | "error";
  placeholder?: JSX.Element;
  maxTagCount?: number | "responsive";
  maxTagPlaceholder?: JSX.Element | ((omittedValues: LabeledValue[]) => JSX.Element);
  tagRender?: (props: SelectTagRenderProps) => JSX.Element;
  labelRender?: (props: LabeledValue) => JSX.Element;
  labelInValue?: boolean;
  notFoundContent?: JSX.Element;
  optionRender?: (params: { option: SelectOptionItem; index: number }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  dropdownRender?: (menu: JSX.Element) => JSX.Element;
  popupMatchSelectWidth?: boolean | number;
  /** Enable virtual scrolling for option menu (defaults to auto when > 50 rows) */
  virtual?: boolean;
  /** Maximum dropdown list height in pixels (default `256`) */
  listHeight?: number;
  /** Estimated option row height in pixels for virtual scrolling (default `32`) */
  listItemHeight?: number;
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  showArrow?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<SelectProps, SelectSemanticName>;
  styles?: SemanticStylesType<SelectProps, SelectSemanticName, ViewStyle & TextStyle & InputStyle>;
  children?: JSX.Element;
  onChange?: (value: SelectValue, option?: SelectOptionItem | SelectOptionItem[]) => void;
  onSearch?: (value: string) => void;
  onSelect?: (value: RawValue | LabeledValue, option: SelectOptionItem) => void;
  onDeselect?: (value: RawValue | LabeledValue, option: SelectOptionItem) => void;
  onClear?: () => void;
  onOpenChange?: (open: boolean) => void;
  onDropdownVisibleChange?: (open: boolean) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export interface SelectOptionProps {
  value: RawValue;
  label?: JSX.Element;
  disabled?: boolean;
  title?: string;
  children?: JSX.Element;
}

export interface SelectOptGroupProps {
  label?: JSX.Element;
  children?: JSX.Element;
}
