import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPresetColorKey } from "../_utils/color";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type TagStatusColor = "success" | "processing" | "error" | "warning" | "default";

export type TagColor = AntdPresetColorKey | `${AntdPresetColorKey}-inverse` | TagStatusColor | (string & {});

export type TagVariant = "filled" | "solid" | "outlined";

export type TagSemanticName = "root" | "icon" | "content" | "close";

export type TagSemanticClassNames = Partial<Record<TagSemanticName, string>>;

export type TagSemanticStyles = Partial<Record<TagSemanticName, StyleProp<ViewStyle>>>;

export interface TagCloseEvent {
  defaultPrevented: boolean;
  preventDefault: () => void;
  stopPropagation: () => void;
}

export interface TagClosableConfig {
  closeIcon?: JSX.Element;
  disabled?: boolean;
  onClose?: (ev: TagCloseEvent) => void;
  accessibilityLabel?: string;
}

export interface TagProps {
  color?: TagColor;
  closable?: boolean | TagClosableConfig;
  closeIcon?: JSX.Element;
  icon?: JSX.Element;
  onClick?: () => void;
  onClose?: (ev: TagCloseEvent) => void;
  href?: string;
  target?: string;
  disabled?: boolean;
  bordered?: boolean;
  variant?: TagVariant;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TagProps, TagSemanticName>;
  styles?: SemanticStylesType<TagProps, TagSemanticName>;
  testID?: string;
  children?: JSX.Element;
}

export interface TagRef {
  nativeElement?: unknown;
}

export interface CheckableTagProps {
  checked?: boolean;
  icon?: JSX.Element;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  onClick?: () => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children?: JSX.Element;
}

export type CheckableTagValue = string | number;

export interface CheckableTagOption<V extends CheckableTagValue = CheckableTagValue> {
  value: V;
  label: JSX.Element;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export type CheckableTagGroupSemanticName = "root" | "item";

export interface CheckableTagGroupProps<V extends CheckableTagValue = CheckableTagValue> {
  options?: Array<CheckableTagOption<V> | V>;
  value?: V | V[] | null;
  defaultValue?: V | V[] | null;
  multiple?: boolean;
  disabled?: boolean;
  onChange?: (value: V | V[] | null) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: Partial<Record<CheckableTagGroupSemanticName, string>>;
  styles?: Partial<Record<CheckableTagGroupSemanticName, StyleProp<ViewStyle>>>;
}

export interface CheckableTagGroupRef {
  nativeElement?: unknown;
}
