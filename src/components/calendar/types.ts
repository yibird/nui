import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { DateInput } from "../_utils/date";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { Locale } from "../../locale";

export type CalendarMode = "year" | "month";

export type CalendarSemanticName = "root" | "header" | "body" | "content" | "item" | "itemContent";

export interface SelectInfo {
  source: "year" | "month" | "date" | "customize";
}

export interface CellRenderInfo {
  originNode: JSX.Element;
  today: Date;
  type: "date" | "month";
}

export type HeaderRender = (config: {
  value: Date;
  type: CalendarMode;
  onChange: (date: Date) => void;
  onTypeChange: (type: CalendarMode) => void;
}) => JSX.Element;

export interface CalendarProps {
  value?: DateInput;
  defaultValue?: DateInput;
  mode?: CalendarMode;
  fullscreen?: boolean;
  validRange?: [DateInput, DateInput];
  disabledDate?: (date: Date) => boolean;
  headerRender?: HeaderRender;
  cellRender?: (date: Date, info: CellRenderInfo) => JSX.Element;
  fullCellRender?: (date: Date, info: CellRenderInfo) => JSX.Element;
  dateCellRender?: (date: Date) => JSX.Element;
  dateFullCellRender?: (date: Date) => JSX.Element;
  monthCellRender?: (date: Date) => JSX.Element;
  monthFullCellRender?: (date: Date) => JSX.Element;
  showWeek?: boolean;
  locale?: Partial<Locale["Calendar"]>;
  onChange?: (date: Date) => void;
  onSelect?: (date: Date, info: SelectInfo) => void;
  onPanelChange?: (date: Date, mode: CalendarMode) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<CalendarProps, CalendarSemanticName>;
  styles?: SemanticStylesType<CalendarProps, CalendarSemanticName>;
}

export interface CalendarRef {
  nativeElement?: unknown;
}
