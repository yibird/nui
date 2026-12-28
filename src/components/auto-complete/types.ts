import type { InputStyle, JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";

export interface AutoCompleteOptionItem {
  value: string;
  label?: JSX.Element;
  disabled?: boolean;
  [key: string]: unknown;
}

export type AutoCompleteSemanticName = "root" | "prefix" | "input" | "placeholder" | "content" | "clear";

export interface AutoCompleteProps {
  options?: Array<AutoCompleteOptionItem | string>;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  backfill?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  filterOption?: boolean | ((inputValue: string, option: AutoCompleteOptionItem) => boolean);
  size?: SizeType;
  variant?: VariantType;
  bordered?: boolean;
  status?: "" | "warning" | "error";
  notFoundContent?: JSX.Element;
  popupMatchSelectWidth?: boolean | number;
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  autoFocus?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<AutoCompleteProps, AutoCompleteSemanticName>;
  styles?: SemanticStylesType<AutoCompleteProps, AutoCompleteSemanticName, ViewStyle & TextStyle & InputStyle>;
  children?: JSX.Element;
  onChange?: (value: string) => void;
  onSearch?: (value: string) => void;
  onSelect?: (value: string, option: AutoCompleteOptionItem) => void;
  onClear?: () => void;
  onOpenChange?: (open: boolean) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export interface AutoCompleteOptionProps {
  value: string;
  label?: JSX.Element;
  disabled?: boolean;
  children?: JSX.Element;
}
