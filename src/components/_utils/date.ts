export type DateInput = Date | string | number | null | undefined;

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, "0");
}

const ISO_DATE_RE = /^(\d{4})[-/](\d{1,2})(?:[-/](\d{1,2}))?(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/;
const TIME_ONLY_RE = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/;

export function parseDate(input: DateInput): Date | null {
  if (input === null || input === undefined || input === "") return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : new Date(input.getTime());
  }
  if (typeof input === "number") {
    const d = new Date(input);
    return Number.isNaN(d.getTime()) ? null : d;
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
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const timeOnly = s.match(TIME_ONLY_RE);
  if (timeOnly) {
    const d = new Date();
    d.setHours(Number(timeOnly[1]), Number(timeOnly[2]), Number(timeOnly[3] ?? 0), 0);
    return d;
  }
  const fallback = new Date(s);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function getWeekOfYear(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function getQuarter(date: Date): number {
  return Math.floor(date.getMonth() / 3) + 1;
}

export function formatDate(input: DateInput, format = "YYYY-MM-DD"): string {
  const d = parseDate(input);
  if (!d) return "";
  const hours24 = d.getHours();
  const hours12 = hours24 % 12 || 12;
  const ampm = hours24 < 12 ? "AM" : "PM";
  const week = getWeekOfYear(d);
  const quarter = getQuarter(d);

  return format
    .replace(/YYYY/g, String(d.getFullYear()))
    .replace(/MM/g, pad2(d.getMonth() + 1))
    .replace(/M(?![a-zA-Z])/g, String(d.getMonth() + 1))
    .replace(/DD/g, pad2(d.getDate()))
    .replace(/D(?![a-zA-Z])/g, String(d.getDate()))
    .replace(/HH/g, pad2(hours24))
    .replace(/H(?![a-zA-Z])/g, String(hours24))
    .replace(/hh/g, pad2(hours12))
    .replace(/h(?![a-zA-Z])/g, String(hours12))
    .replace(/mm/g, pad2(d.getMinutes()))
    .replace(/ss/g, pad2(d.getSeconds()))
    .replace(/Wo/g, `${week}`)
    .replace(/ww/g, pad2(week))
    .replace(/Q/g, String(quarter))
    .replace(/A/g, ampm)
    .replace(/a/g, ampm.toLowerCase());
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

export function isDateInRange(d: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const s = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const e = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  const min = Math.min(s, e);
  const max = Math.max(s, e);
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

export function buildCalendarMonth(year: number, month: number, weekStartsOn = 0): CalendarCellData[] {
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

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}
