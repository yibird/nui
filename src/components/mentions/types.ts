import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";
import type { ValidateStatus } from "../form/context";

export interface MentionsOptionProps {
  value: string;
  label?: JSX.Element;
  content?: JSX.Element;
  children?: JSX.Element;
  disabled?: boolean;
  key?: string | number;
  [k: string]: unknown;
}

export interface MentionsConfig {
  prefix?: string | string[];
  split?: string;
}

export interface MentionsEntity {
  prefix: string;
  value: string;
}

export type MentionSemanticName = "root" | "textarea" | "popup" | "suffix";

export interface MentionsProps {
  options?: MentionsOptionProps[];
  prefix?: string | string[];
  split?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placement?: "top" | "bottom";
  notFoundContent?: JSX.Element;
  filterOption?: false | ((input: string, option: MentionsOptionProps) => boolean);
  labelRender?: (ctx: { option: MentionsOptionProps; index: number }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<MentionsProps, MentionSemanticName>;
  styles?: SemanticStylesType<MentionsProps, MentionSemanticName, ViewStyle>;
  onChange?: (value: string) => void;
  onSelect?: (option: MentionsOptionProps, prefix: string) => void;
  onSearch?: (text: string, prefix: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
  children?: JSX.Element;
}
