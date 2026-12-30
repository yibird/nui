import { isDate, isNullish, isNumber, isValidDate } from "./is";
import { memoize } from "./memoize";

export type DateInput = Date | string | number | null | undefined;

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

const ISO_DATE_RE = /^(\d{4})[-/](\d{1,2})(?:[-/](\d{1,2}))?(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/;
const TIME_ONLY_RE = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/;

export function parseDate(input: DateInput): Date | null {
  if (isNullish(input) || input === "") return null;
  if (isDate(input)) {
    return isValidDate(input) ? new Date(input.getTime()) : null;
  }
  if (isNumber(input)) {
    const d = new Date(input);
    return isValidDate(d) ? d : null;
  }
  const s = input.trim();
  const iso = s.match(ISO_DATE_RE);
  if (iso) {
    const d = new Date(
      Number(iso[1]),
      Number(iso[2]) - 1,
      Number(iso[3] ?? 1),
      Number(iso[4] ?? 0),
      Number(iso[5] ?? 0),
      Number(iso[6] ?? 0),
    );
    return isValidDate(d) ? d : null;
  }
  const timeOnly = s.match(TIME_ONLY_RE);
  if (timeOnly) {
    const d = new Date();
    d.setHours(Number(timeOnly[1]), Number(timeOnly[2]), Number(timeOnly[3] ?? 0), 0);
    return d;
  }
  const fallback = new Date(s);
  return isValidDate(fallback) ? fallback : null;
}

export function getWeekOfYear(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getISOWeekYear(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  return target.getUTCFullYear();
}

export function getQuarter(date: Date): number {
  return Math.floor(date.getMonth() / 3) + 1;
}

const FORMAT_TOKEN_RE = /\[([^\]]*)\]|YYYY|MM|M(?![a-zA-Z])|DD|D(?![a-zA-Z])|HH|H(?![a-zA-Z])|hh|h(?![a-zA-Z])|mm|ss|Wo|wo|ww|Q|A|a/g;

export function formatDate(input: DateInput, format = "YYYY-MM-DD"): string {
  const d = parseDate(input);
  if (!d) return "";
  const hours24 = d.getHours();
  const hours12 = hours24 % 12 || 12;
  const ampm = hours24 < 12 ? "AM" : "PM";
  let cachedWeek: number | undefined;
  const getWeek = () => {
    if (cachedWeek === undefined) cachedWeek = getWeekOfYear(d);
    return cachedWeek;
  };
  const quarter = getQuarter(d);

  FORMAT_TOKEN_RE.lastIndex = 0;
  return format.replace(FORMAT_TOKEN_RE, (match, escaped: string | undefined) => {
    if (escaped !== undefined) return escaped;
    switch (match) {
      case "YYYY": return String(d.getFullYear());
      case "MM": return pad2(d.getMonth() + 1);
      case "M": return String(d.getMonth() + 1);
      case "DD": return pad2(d.getDate());
      case "D": return String(d.getDate());
      case "HH": return pad2(hours24);
      case "H": return String(hours24);
      case "hh": return pad2(hours12);
      case "h": return String(hours12);
      case "mm": return pad2(d.getMinutes());
      case "ss": return pad2(d.getSeconds());
      case "Wo":
      case "wo": return `${getWeek()}`;
      case "ww": return pad2(getWeek());
      case "Q": return String(quarter);
      case "A": return ampm;
      case "a": return ampm.toLowerCase();
      default: return match;
    }
  });
}

export function formatTime(input: DateInput, format = "HH:mm:ss"): string {
  return formatDate(input, format);
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isSameMonth(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function isSameYear(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear();
}

function dayKey(d: Date): number {
  return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
}

export function isDateInRange(d: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  const t = dayKey(d);
  const s = dayKey(start);
  const e = dayKey(end);
  const min = s <= e ? s : e;
  const max = s <= e ? e : s;
  return t >= min && t <= max;
}

export interface CalendarCellData {
  date: Date;
  year: number;
  month: number;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  week: number;
}

function buildCalendarMonthRaw(year: number, month: number, weekStartsOn: number): CalendarCellData[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() - weekStartsOn + 7) % 7;
  const startDate = new Date(year, month, 1 - startOffset);
  const today = new Date();

  const cells: CalendarCellData[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    cells.push({
      date: d,
      year: d.getFullYear(),
      month: d.getMonth(),
      day: d.getDate(),
      inMonth: d.getMonth() === month && d.getFullYear() === year,
      isToday: isSameDay(d, today),
      week: getWeekOfYear(d),
    });
  }
  return cells;
}

const memoizedCalendarMonth = memoize(
  (year: number, month: number, weekStartsOn: number) => buildCalendarMonthRaw(year, month, weekStartsOn),
  {
    maxSize: 36,
    keyResolver: (year, month, weekStartsOn) => {
      const todayKey = dayKey(new Date());
      return `${year}-${month}-${weekStartsOn}-${todayKey}`;
    },
  },
);

export function buildCalendarMonth(year: number, month: number, weekStartsOn = 0): CalendarCellData[] {
  return memoizedCalendarMonth(year, month, weekStartsOn);
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}
