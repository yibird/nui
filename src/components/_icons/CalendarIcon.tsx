import { createSvgIcon, strokeSvg } from "./IconBase";

export const buildCalendarSvg = (color: string, strokeWidth = 1.8): string =>
  strokeSvg(`<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3.2v3.5M16 3.2v3.5"/>`, color, strokeWidth);

export const CalendarIcon = createSvgIcon(buildCalendarSvg);

export default CalendarIcon;