import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { DateInput } from "../_utils/date";
import type { DisabledTimeConfig } from "../time-picker/types";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";
import type { ValidateStatus } from "../form/context";

export type PickerMode = "date" | "week" | "month" | "quarter" | "year";

export interface ShowTimeOptions {
  format?: string;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  use12Hours?: boolean;
}

export interface DatePresetItem<T = DateInput> {
  label: JSX.Element;
  value: T | (() => T);
}

export type DatePickerSemanticName = "root" | "prefix" | "input" | "suffix" | "popup";

export interface DatePickerProps {
  picker?: PickerMode;
  value?: DateInput;
  defaultValue?: DateInput;
  format?: string;
  showTime?: boolean | ShowTimeOptions;
  showToday?: boolean;
  showNow?: boolean;
  presets?: DatePresetItem<DateInput>[];
  disabledDate?: (date: Date) => boolean;
  disabledTime?: (date: Date | null) => DisabledTimeConfig;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean;
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placeholder?: string;
  needConfirm?: boolean;
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  renderExtraFooter?: (mode: PickerMode) => JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<DatePickerProps, DatePickerSemanticName>;
  styles?: SemanticStylesType<DatePickerProps, DatePickerSemanticName, ViewStyle>;
  onChange?: (date: Date | null, dateString: string) => void;
  onPanelChange?: (date: Date, mode: PickerMode) => void;
  onOk?: (date: Date) => void;
  onOpenChange?: (open: boolean) => void;
  onClear?: () => void;
}

export type RangeValue = [DateInput, DateInput] | null | undefined;

export interface DateRangePickerProps {
  picker?: PickerMode;
  value?: RangeValue;
  defaultValue?: RangeValue;
  format?: string;
  showTime?: boolean | ShowTimeOptions;
  presets?: DatePresetItem<[DateInput, DateInput]>[];
  disabledDate?: (date: Date) => boolean;
  disabledTime?: (date: Date | null, partial: "start" | "end") => DisabledTimeConfig;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean | [boolean, boolean];
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placeholder?: [string, string];
  needConfirm?: boolean;
  separator?: JSX.Element;
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  renderExtraFooter?: (mode: PickerMode) => JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onChange?: (dates: [Date, Date] | null, dateStrings: [string, string]) => void;
  onCalendarChange?: (dates: [Date | null, Date | null], dateStrings: [string, string]) => void;
  onPanelChange?: (dates: [Date, Date], modes: [PickerMode, PickerMode]) => void;
  onOk?: (dates: [Date, Date]) => void;
  onOpenChange?: (open: boolean) => void;
  onClear?: () => void;
}
