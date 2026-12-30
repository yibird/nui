import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { DateInput } from "../_utils/date";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";
import type { ValidateStatus } from "../form/context";

export type TimePickerSemanticName = "root" | "prefix" | "input" | "suffix";

export interface DisabledTimeConfig {
  disabledHours?: () => number[];
  disabledMinutes?: (selectedHour: number) => number[];
  disabledSeconds?: (selectedHour: number, selectedMinute: number) => number[];
}

export interface TimePickerProps {
  value?: DateInput;
  defaultValue?: DateInput;
  format?: string;
  use12Hours?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  showNow?: boolean;
  needConfirm?: boolean;
  order?: boolean;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean;
  disabledTime?: () => DisabledTimeConfig;
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placeholder?: string;
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  renderExtraFooter?: () => JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TimePickerProps, TimePickerSemanticName>;
  styles?: SemanticStylesType<TimePickerProps, TimePickerSemanticName, ViewStyle>;
  onChange?: (time: Date | null, timeString: string) => void;
  onOpenChange?: (open: boolean) => void;
  onOk?: (time: Date) => void;
  onClear?: () => void;
}

export interface TimeRangePickerProps {
  value?: [DateInput, DateInput] | null;
  defaultValue?: [DateInput, DateInput] | null;
  format?: string;
  use12Hours?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  needConfirm?: boolean;
  order?: boolean;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean | [boolean, boolean];
  disabledTime?: (date?: Date, partial?: "start" | "end") => DisabledTimeConfig;
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placeholder?: [string, string];
  separator?: JSX.Element;
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  renderExtraFooter?: () => JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onChange?: (times: [Date, Date] | null, timeStrings: [string, string]) => void;
  onOpenChange?: (open: boolean) => void;
  onOk?: (times: [Date, Date]) => void;
  onClear?: () => void;
}
