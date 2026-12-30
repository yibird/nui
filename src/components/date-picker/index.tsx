import { Button } from "nsh/base";
import { batch, cleanup, effect, Scroll, Text, View, computed, signal } from "nsh";
import type { JSX, ScrollRef, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { getControlFrameStyle, motionDuration, PopupOverlay, resolveControlFontSize, resolveControlHeight, resolveControlRadius, resolveControlStatus, resolveControlVariant } from "../_internal";
import { buildCalendarMonth, formatDate, getISOWeekYear, getQuarter, getWeekOfYear, isDateInRange, isSameDay, isSameMonth, isSameYear, pad2, parseDate, type DateInput } from "../_utils/date";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import type { DisabledTimeConfig } from "../time-picker/types";
import { Calendar, CloseCircleFilled, DoubleLeft, DoubleRight, Left, renderTintedNode, Right, SwapRight } from "../_icons";
import type { PickerMode, ShowTimeOptions, DatePickerProps, RangeValue, DateRangePickerProps } from "./types";

export type { PickerMode, ShowTimeOptions, DatePresetItem, DatePickerSemanticName, DatePickerProps, RangeValue, DateRangePickerProps } from "./types";

type InternalPanelMode = PickerMode | "decade";

function defaultFormatForPicker(picker: PickerMode, showTime?: boolean | ShowTimeOptions): string {
  switch (picker) {
    case "year": return "YYYY";
    case "quarter": return "YYYY-[Q]Q";
    case "month": return "YYYY-MM";
    case "week": return "YYYY-wo";
    default: {
      if (!showTime) return "YYYY-MM-DD";
      const use12 = typeof showTime === "object" && Boolean(showTime.use12Hours);
      return use12 ? "YYYY-MM-DD hh:mm:ss A" : "YYYY-MM-DD HH:mm:ss";
    }
  }
}

function formatPickerValue(d: Date | null, picker: PickerMode, fmt?: string, showTime?: boolean | ShowTimeOptions): string {
  if (!d) return "";
  if (fmt) {
    return formatDate(d, fmt);
  }
  if (picker === "week") return `${getISOWeekYear(d)}-${pad2(getWeekOfYear(d))}W`;
  if (picker === "quarter") return `${d.getFullYear()}-Q${getQuarter(d)}`;
  return formatDate(d, defaultFormatForPicker(picker, showTime));
}

function isSameWeek(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return getISOWeekYear(a) === getISOWeekYear(b) && getWeekOfYear(a) === getWeekOfYear(b);
}

function stepArray(max: number, step = 1): number[] {
  const s = Math.max(1, step);
  const out: number[] = [];
  for (let i = 0; i < max; i += s) out.push(i);
  return out;
}

function MiniTimeColumn(props: {
  values: number[];
  selected: number;
  disabledSet?: ReadonlySet<number>;
  formatItem?: (v: number) => string;
  onSelect: (v: number) => void;
}): JSX.Element {
  const { token } = useToken();
  let scrollRef: ScrollRef | null = null;
  let didMount = false;
  effect(() => {
    const idx = props.values.indexOf(props.selected);
    if (idx >= 0 && scrollRef) {
      const animated = didMount && token().motion !== false;
      didMount = true;
      queueMicrotask(() => scrollRef?.scrollTo({ y: idx * 28, animated }));
    }
  });
  return (
    <Scroll
      ref={(el) => { scrollRef = el; }}
      style={{ width: 56, height: 224, paddingVertical: 4, borderLeftWidth: 1, borderLeftColor: token().colorSplit }}
    >
      <Each of={props.values} key={(v) => v}>
        {(v) => {
          const active = () => props.selected === v();
          const dis = () => Boolean(props.disabledSet?.has(v()));
          return (
            <View
              onPress={() => {
                if (!dis()) props.onSelect(v());
              }}
              hoverStyle={dis() || active() ? undefined : { backgroundColor: token().controlItemBgHover }}
              style={{
                height: 28,
                marginHorizontal: 4,
                borderRadius: token().borderRadiusSM,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: active() ? token().controlItemBgActive : "transparent",
                cursor: dis() ? "not-allowed" : "pointer",
                transitionProperty: "background-color",
                transitionDuration: motionDuration(token(), 200),
              }}
            >
              <Text
                style={{
                  fontSize: token().fontSize,
                  color: dis() ? token().colorTextDisabled : token().colorText,
                  fontWeight: "400",
                }}
              >
                {props.formatItem ? props.formatItem(v()) : pad2(v())}
              </Text>
            </View>
          );
        }}
      </Each>
    </Scroll>
  );
}

function PickerTimeColumns(props: {
  date: Date;
  opts: ShowTimeOptions;
  disabledTime?: DisabledTimeConfig;
  onPart: (part: "h" | "m" | "s" | "ampm", val: number | "AM" | "PM") => void;
}): JSX.Element {
  const { token } = useToken();
  const fmt = () => props.opts.format ?? (props.opts.use12Hours ? "hh:mm:ss A" : "HH:mm:ss");
  const showH = () => /[Hh]/.test(fmt());
  const showM = () => /m/.test(fmt());
  const showS = () => /s/.test(fmt());
  const use12 = () => Boolean(props.opts.use12Hours);
  const hour24 = () => props.date.getHours();
  const isPM = () => hour24() >= 12;

  const disHours = () => {
    const raw = new Set(props.disabledTime?.disabledHours?.() ?? []);
    if (!use12()) return raw;
    const mapped = new Set<number>();
    for (let h = 0; h < 12; h += 1) {
      if (raw.has(isPM() ? h + 12 : h)) mapped.add(h);
    }
    return mapped;
  };
  const disMinutes = () => new Set(props.disabledTime?.disabledMinutes?.(hour24()) ?? []);
  const disSeconds = () => new Set(props.disabledTime?.disabledSeconds?.(hour24(), props.date.getMinutes()) ?? []);

  return (
    <View style={{ flexDirection: "row" }}>
      <If when={showH()}>
        <MiniTimeColumn
          values={stepArray(use12() ? 12 : 24, props.opts.hourStep)}
          selected={use12() ? hour24() % 12 : hour24()}
          disabledSet={disHours()}
          formatItem={(v) => pad2(use12() && v === 0 ? 12 : v)}
          onSelect={(v) => props.onPart("h", v)}
        />
      </If>
      <If when={showM()}>
        <MiniTimeColumn
          values={stepArray(60, props.opts.minuteStep)}
          selected={props.date.getMinutes()}
          disabledSet={disMinutes()}
          onSelect={(v) => props.onPart("m", v)}
        />
      </If>
      <If when={showS()}>
        <MiniTimeColumn
          values={stepArray(60, props.opts.secondStep)}
          selected={props.date.getSeconds()}
          disabledSet={disSeconds()}
          onSelect={(v) => props.onPart("s", v)}
        />
      </If>
      <If when={use12()}>
        <Scroll style={{ width: 44, height: 224, paddingVertical: 4, borderLeftWidth: 1, borderLeftColor: token().colorSplit }}>
          {(["AM", "PM"] as const).map((ap) => {
            const active = () => (isPM() ? "PM" : "AM") === ap;
            return (
              <View
                onPress={() => props.onPart("ampm", ap)}
                hoverStyle={active() ? undefined : { backgroundColor: token().controlItemBgHover }}
                style={{
                  height: 28,
                  marginHorizontal: 4,
                  borderRadius: token().borderRadiusSM,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: active() ? token().controlItemBgActive : "transparent",
                  cursor: "pointer",
                }}
              >
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>{ap}</Text>
              </View>
            );
          })}
        </Scroll>
      </If>
    </View>
  );
}

interface CalendarPanelProps {
  baseMode: PickerMode;
  panelMode: InternalPanelMode;
  viewDate: Date;
  selectedDate: Date | null;
  rangeStart?: Date | null;
  rangeEnd?: Date | null;
  hoverDate?: Date | null;
  disabledDate?: (d: Date) => boolean;
  hidePrevNext?: "prev" | "next" | "none";
  onChangeView: (d: Date) => void;
  onChangeMode: (m: InternalPanelMode) => void;
  onSelectDate: (d: Date) => void;
  onHoverDate?: (d: Date | null) => void;
}

function CalendarPanel(props: CalendarPanelProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();

  const year = () => props.viewDate.getFullYear();
  const month = () => props.viewDate.getMonth();
  const decadeStart = () => Math.floor(year() / 10) * 10;
  const centuryStart = () => Math.floor(year() / 100) * 100;

  const shiftMonth = (delta: number) => {
    const next = new Date(year(), month() + delta, 1);
    props.onChangeView(next);
  };
  const shiftYear = (delta: number) => {
    const next = new Date(year() + delta, month(), 1);
    props.onChangeView(next);
  };

  const cells = computed(() => buildCalendarMonth(year(), month(), 0));
  const weeks = computed(() => {
    const c = cells();
    const rows: typeof c[] = [];
    for (let i = 0; i < c.length; i += 7) rows.push(c.slice(i, i + 7));
    return rows;
  });

  const yearList = computed(() => {
    const start = decadeStart() - 1;
    return Array.from({ length: 12 }, (_, i) => start + i);
  });

  const decadeList = computed(() => {
    const start = centuryStart() - 10;
    return Array.from({ length: 12 }, (_, i) => start + i * 10);
  });

  const headerBtnStyle: ViewStyle = {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: token().borderRadiusSM,
    cursor: "pointer",
  };

  const rangeMin = () => {
    const s = props.rangeStart ?? null;
    const e = props.rangeEnd ?? props.hoverDate ?? null;
    if (!s || !e) return null;
    return s.getTime() <= e.getTime() ? s : e;
  };
  const rangeMax = () => {
    const s = props.rangeStart ?? null;
    const e = props.rangeEnd ?? props.hoverDate ?? null;
    if (!s || !e) return null;
    return s.getTime() >= e.getTime() ? s : e;
  };

  return (
    <View
      onMouseLeave={() => props.onHoverDate?.(null)}
      style={{ width: 288, paddingHorizontal: 18, paddingTop: 0, paddingBottom: 8 }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: 40,
          marginHorizontal: -18,
          paddingHorizontal: 8,
          borderBottomWidth: 1,
          borderBottomColor: token().colorSplit,
          marginBottom: 8,
        }}
      >
        <View style={{ flexDirection: "row", gap: 2, width: 52 }}>
          <If when={props.hidePrevNext !== "prev"}>
            <View
              hoverStyle={{ backgroundColor: token().controlItemBgHover }}
              onPress={() => shiftYear(props.panelMode === "decade" ? -100 : props.panelMode === "year" ? -10 : -1)}
              style={headerBtnStyle}
            >
              <DoubleLeft size={12} color={token().colorTextSecondary} />
            </View>
            <If when={props.panelMode === "date" || props.panelMode === "week"}>
              <View
                hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                onPress={() => shiftMonth(-1)}
                style={headerBtnStyle}
              >
                <Left size={12} color={token().colorTextSecondary} />
              </View>
            </If>
          </If>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <If when={props.panelMode === "decade"}>
            <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorText }}>
              {`${centuryStart()}-${centuryStart() + 99}`}
            </Text>
          </If>
          <If when={props.panelMode === "year"}>
            <View onPress={() => props.onChangeMode("decade")} style={{ cursor: "pointer" }}>
              <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorText }}>
                {`${decadeStart()}-${decadeStart() + 9}`}
              </Text>
            </View>
          </If>
          <If when={props.panelMode === "month" || props.panelMode === "quarter"}>
            <View onPress={() => props.onChangeMode("year")} style={{ cursor: "pointer" }}>
              <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorText }}>
                {`${year()}${locale().Calendar.year}`}
              </Text>
            </View>
          </If>
          <If when={props.panelMode === "date" || props.panelMode === "week"}>
            <View onPress={() => props.onChangeMode("year")} style={{ cursor: "pointer" }}>
              <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorText }}>
                {`${year()}${locale().Calendar.year}`}
              </Text>
            </View>
            <View onPress={() => props.onChangeMode("month")} style={{ cursor: "pointer" }}>
              <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorText }}>
                {locale().DatePicker.shortMonths[month()]}
              </Text>
            </View>
          </If>
        </View>

        <View style={{ flexDirection: "row", gap: 2, width: 52, justifyContent: "flex-end" }}>
          <If when={props.hidePrevNext !== "next"}>
            <If when={props.panelMode === "date" || props.panelMode === "week"}>
              <View
                hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                onPress={() => shiftMonth(1)}
                style={headerBtnStyle}
              >
                <Right size={12} color={token().colorTextSecondary} />
              </View>
            </If>
            <View
              hoverStyle={{ backgroundColor: token().controlItemBgHover }}
              onPress={() => shiftYear(props.panelMode === "decade" ? 100 : props.panelMode === "year" ? 10 : 1)}
              style={headerBtnStyle}
            >
              <DoubleRight size={12} color={token().colorTextSecondary} />
            </View>
          </If>
        </View>
      </View>

      {/* Date / Week grid */}
      <If when={props.panelMode === "date" || props.panelMode === "week"}>
        <View>
          <View style={{ flexDirection: "row", marginBottom: 4 }}>
            <If when={props.panelMode === "week"}>
              <View style={{ width: 32, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextTertiary }}>W</Text>
              </View>
            </If>
            <Each of={locale().DatePicker.shortWeekdays} key="index">
              {(wd) => (
                <View style={{ flex: 1, height: 26, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>{wd()}</Text>
                </View>
              )}
            </Each>
          </View>
          <Each of={weeks()} key="index">
            {(weekCells) => {
              const isSelectedWeek = () => {
                if (props.panelMode !== "week") return false;
                return weekCells().some(
                  (c) =>
                    isSameDay(props.selectedDate, c.date) ||
                    isSameDay(props.rangeStart ?? null, c.date) ||
                    isSameDay(props.rangeEnd ?? null, c.date),
                );
              };
              return (
                <View
                  style={{
                    flexDirection: "row",
                    marginBottom: 2,
                    borderRadius: props.panelMode === "week" ? token().borderRadiusSM : 0,
                    backgroundColor: isSelectedWeek() ? token().colorPrimary : "transparent",
                  }}
                >
                  <If when={props.panelMode === "week"}>
                    <View style={{ width: 32, height: 36, alignItems: "center", justifyContent: "center" }}>
                      <Text
                        style={{
                          fontSize: token().fontSizeSM,
                          color: isSelectedWeek() ? token().colorTextLightSolid : token().colorTextTertiary,
                        }}
                      >
                        {String(weekCells()[0]?.week ?? "")}
                      </Text>
                    </View>
                  </If>
                  <Each of={weekCells()} key={(c) => `${c.year}-${c.month}-${c.day}`}>
                    {(cell) => {
                      const disabled = () => Boolean(props.disabledDate?.(cell().date));
                      const isSel = () =>
                        isSameDay(props.selectedDate, cell().date) ||
                        isSameDay(props.rangeStart, cell().date) ||
                        isSameDay(props.rangeEnd, cell().date);
                      const inRange = () => {
                        const a = rangeMin();
                        const b = rangeMax();
                        return a && b ? isDateInRange(cell().date, a, b) : false;
                      };
                      const isEdge = () =>
                        isSameDay(props.rangeStart, cell().date) || isSameDay(props.rangeEnd, cell().date);

                      return (
                        <View
                          onMouseEnter={() => {
                            if (!disabled()) props.onHoverDate?.(cell().date);
                          }}
                          onPress={() => {
                            if (!disabled()) props.onSelectDate(cell().date);
                          }}
                          style={{
                            flex: 1,
                            height: 36,
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: disabled() ? "not-allowed" : "pointer",
                          }}
                        >
                          <View
                            style={{
                              width: "100%",
                              height: 24,
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: disabled()
                                ? token().colorBgContainerDisabled
                                : inRange() && !isEdge()
                                  ? token().colorPrimaryBg
                                  : "transparent",
                            }}
                          >
                            <View
                              hoverStyle={disabled() || isSel() || isSelectedWeek() ? undefined : { backgroundColor: token().controlItemBgHover }}
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: token().borderRadiusSM,
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: isSelectedWeek()
                                  ? "transparent"
                                  : isSel()
                                    ? disabled()
                                      ? token().colorFillSecondary
                                      : token().colorPrimary
                                    : "transparent",
                                borderWidth: cell().isToday && !isSel() && !isSelectedWeek() ? 1 : 0,
                                borderStyle: "solid",
                                borderColor: disabled() ? token().colorTextDisabled : token().colorPrimary,
                                transitionProperty: "background-color",
                                transitionDuration: motionDuration(token(), 200),
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: token().fontSize,
                                  color: disabled()
                                    ? token().colorTextDisabled
                                    : isSel() || isSelectedWeek()
                                      ? "#ffffff"
                                      : cell().inMonth
                                        ? token().colorText
                                        : token().colorTextQuaternary,
                                }}
                              >
                                {String(cell().day)}
                              </Text>
                            </View>
                          </View>
                        </View>
                      );
                    }}
                  </Each>
                </View>
              );
            }}
          </Each>
        </View>
      </If>

      {/* Month grid */}
      <If when={props.panelMode === "month"}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", paddingVertical: 8 }}>
          <Each of={locale().DatePicker.shortMonths} key="index">
            {(mLabel, mIdx) => {
              const d = () => new Date(year(), mIdx(), 1);
              const disabled = () => Boolean(props.disabledDate?.(d()));
              const active = () => isSameMonth(props.selectedDate, d()) || isSameMonth(props.rangeStart, d()) || isSameMonth(props.rangeEnd, d());
              const inMonthRange = () => {
                const a = rangeMin();
                const b = rangeMax();
                if (!a || !b) return false;
                const ym = year() * 12 + mIdx();
                const aYM = a.getFullYear() * 12 + a.getMonth();
                const bYM = b.getFullYear() * 12 + b.getMonth();
                return ym >= aYM && ym <= bYM;
              };
              return (
                <View
                  onMouseEnter={() => {
                    if (!disabled()) props.onHoverDate?.(d());
                  }}
                  onPress={() => {
                    if (disabled()) return;
                    if (props.baseMode === "month") props.onSelectDate(d());
                    else {
                      props.onChangeView(d());
                      props.onChangeMode(props.baseMode);
                    }
                  }}
                  style={{ width: "33.33%", paddingVertical: 8, alignItems: "center", cursor: disabled() ? "not-allowed" : "pointer" }}
                >
                  <View
                    style={{
                      width: "100%",
                      alignItems: "center",
                      backgroundColor: !disabled() && inMonthRange() && !active() ? token().colorPrimaryBg : "transparent",
                    }}
                  >
                    <View
                      hoverStyle={disabled() || active() ? undefined : { backgroundColor: token().controlItemBgHover }}
                      style={{
                        minWidth: 60,
                        height: 24,
                        paddingHorizontal: 8,
                        borderRadius: token().borderRadiusSM,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: disabled()
                          ? token().colorBgContainerDisabled
                          : active()
                            ? token().colorPrimary
                            : "transparent",
                      }}
                    >
                      <Text style={{ fontSize: token().fontSize, color: disabled() ? token().colorTextDisabled : active() ? "#ffffff" : token().colorText }}>
                        {mLabel()}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            }}
          </Each>
        </View>
      </If>

      {/* Quarter grid */}
      <If when={props.panelMode === "quarter"}>
        <View style={{ flexDirection: "row", paddingVertical: 16, gap: 6 }}>
          <Each of={[1, 2, 3, 4]} key={(q) => q}>
            {(q) => {
              const d = () => new Date(year(), (q() - 1) * 3, 1);
              const active = () =>
                Boolean(
                  (props.selectedDate &&
                    props.selectedDate.getFullYear() === year() &&
                    getQuarter(props.selectedDate) === q()) ||
                  (props.rangeStart &&
                    props.rangeStart.getFullYear() === year() &&
                    getQuarter(props.rangeStart) === q()) ||
                  (props.rangeEnd &&
                    props.rangeEnd.getFullYear() === year() &&
                    getQuarter(props.rangeEnd) === q()),
                );
              const inQuarterRange = () => {
                const a = rangeMin();
                const b = rangeMax();
                if (!a || !b) return false;
                const qStart = d().getTime();
                const qEnd = new Date(year(), q() * 3, 0).getTime();
                return qEnd >= a.getTime() && qStart <= b.getTime();
              };
              const disabled = () => Boolean(props.disabledDate?.(d()));
              return (
                <View
                  onMouseEnter={() => {
                    if (!disabled()) props.onHoverDate?.(d());
                  }}
                  onPress={() => {
                    if (!disabled()) props.onSelectDate(d());
                  }}
                  hoverStyle={disabled() || active() ? undefined : { backgroundColor: token().controlItemBgHover }}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: token().borderRadiusSM,
                    alignItems: "center",
                    backgroundColor: disabled()
                      ? token().colorBgContainerDisabled
                      : active()
                        ? token().colorPrimary
                        : inQuarterRange()
                          ? token().colorPrimaryBg
                          : "transparent",
                    cursor: disabled() ? "not-allowed" : "pointer",
                  }}
                >
                  <Text style={{ fontSize: token().fontSize, color: disabled() ? token().colorTextDisabled : active() ? token().colorTextLightSolid : token().colorText }}>
                    {`Q${q()}`}
                  </Text>
                </View>
              );
            }}
          </Each>
        </View>
      </If>

      {/* Year grid */}
      <If when={props.panelMode === "year"}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", paddingVertical: 8 }}>
          <Each of={yearList()} key={(y) => y}>
            {(y) => {
              const inDecade = () => y() >= decadeStart() && y() <= decadeStart() + 9;
              const d = () => new Date(y(), month(), 1);
              const active = () => isSameYear(props.selectedDate, d()) || isSameYear(props.rangeStart, d()) || isSameYear(props.rangeEnd, d());
              const inYearRange = () => {
                const a = rangeMin();
                const b = rangeMax();
                if (!a || !b) return false;
                return y() >= a.getFullYear() && y() <= b.getFullYear();
              };
              const disabled = () => Boolean(props.disabledDate?.(d()));
              return (
                <View
                  onMouseEnter={() => {
                    if (!disabled()) props.onHoverDate?.(d());
                  }}
                  onPress={() => {
                    if (disabled()) return;
                    if (props.baseMode === "year") props.onSelectDate(d());
                    else {
                      props.onChangeView(d());
                      props.onChangeMode(props.baseMode === "month" || props.baseMode === "quarter" ? props.baseMode : "month");
                    }
                  }}
                  style={{ width: "33.33%", paddingVertical: 8, alignItems: "center", cursor: disabled() ? "not-allowed" : "pointer" }}
                >
                  <View
                    style={{
                      width: "100%",
                      alignItems: "center",
                      backgroundColor: !disabled() && inYearRange() && !active() ? token().colorPrimaryBg : "transparent",
                    }}
                  >
                    <View
                      hoverStyle={disabled() || active() ? undefined : { backgroundColor: token().controlItemBgHover }}
                      style={{
                        minWidth: 60,
                        height: 24,
                        paddingHorizontal: 8,
                        borderRadius: token().borderRadiusSM,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: disabled()
                          ? token().colorBgContainerDisabled
                          : active()
                            ? token().colorPrimary
                            : "transparent",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: token().fontSize,
                          color: disabled()
                            ? token().colorTextDisabled
                            : active()
                              ? "#ffffff"
                              : inDecade()
                                ? token().colorText
                                : token().colorTextQuaternary,
                        }}
                      >
                        {String(y())}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            }}
          </Each>
        </View>
      </If>

      {/* Decade grid (10 decades + adjacent 2) */}
      <If when={props.panelMode === "decade"}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", paddingVertical: 8 }}>
          <Each of={decadeList()} key={(ds) => ds}>
            {(ds) => {
              const inCentury = () => ds() >= centuryStart() && ds() <= centuryStart() + 99;
              const active = () => year() >= ds() && year() <= ds() + 9;
              return (
                <View
                  onPress={() => {
                    props.onChangeView(new Date(ds(), month(), 1));
                    props.onChangeMode("year");
                  }}
                  style={{ width: "33.33%", paddingVertical: 8, alignItems: "center", cursor: "pointer" }}
                >
                  <View
                    hoverStyle={active() ? undefined : { backgroundColor: token().controlItemBgHover }}
                    style={{
                      minWidth: 74,
                      height: 24,
                      paddingHorizontal: 6,
                      borderRadius: token().borderRadiusSM,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: active() ? token().colorPrimary : "transparent",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: token().fontSizeSM,
                        color: active()
                          ? "#ffffff"
                          : inCentury()
                            ? token().colorText
                            : token().colorTextQuaternary,
                      }}
                    >
                      {`${ds()}-${ds() + 9}`}
                    </Text>
                  </View>
                </View>
              );
            }}
          </Each>
        </View>
      </If>
    </View>
  );
}

function DatePickerComponent(props: DatePickerProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  if (formCtx.registerFeedbackHost) {
    cleanup(formCtx.registerFeedbackHost());
  }

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const pickerMode = (): PickerMode => props.picker ?? "date";
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = () => resolveControlVariant(props.variant, props.bordered, config.variant());
  const mergedStatus = (): ValidateStatus => resolveControlStatus(props.status, formCtx.status());
  const showTime = () => Boolean(props.showTime && pickerMode() === "date");
  const needConfirm = () => Boolean(props.needConfirm ?? showTime());
  const timeOpts = (): ShowTimeOptions => (typeof props.showTime === "object" ? props.showTime : {});

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<DateInput>(null, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined ? null : (fv as DateInput);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue,
  });

  const selectedDate = computed(() => parseDate(mergedValue()));
  const draftDate = signal<Date | null>(null);
  const viewDate = signal<Date>(selectedDate() ?? new Date());
  const panelMode = signal<InternalPanelMode>(pickerMode());
  const hovered = signal(false);
  const focused = signal(false);
  const clearHovered = signal(false);
  let suppressNextPress = false;
  let triggerRef: ViewRef | null = null;

  const [open, setOpenState] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => props.onOpenChange?.(next),
  });

  const activeDate = () => (needConfirm() && open() ? (draftDate() ?? selectedDate()) : selectedDate());

  const setOpen = (next: boolean) => {
    if (mergedDisabled() && next) return;
    if (next) {
      panelMode.set(pickerMode());
      const cur = selectedDate();
      viewDate.set(cur ? new Date(cur.getTime()) : new Date());
      draftDate.set(cur ? new Date(cur.getTime()) : null);
    } else {
      formCtx.onFieldBlur?.();
    }
    setOpenState(next);
  };

  const commitDate = (d: Date | null, close = true) => {
    setMergedValue(d);
    const str = formatPickerValue(d, pickerMode(), props.format, props.showTime);
    props.onChange?.(d, str);
    formCtx.onFieldChange?.(d);
    if (close) setOpen(false);
  };

  const handleSelectDate = (d: Date) => {
    const prev = activeDate() ?? new Date();
    const merged = new Date(
      d.getFullYear(),
      d.getMonth(),
      d.getDate(),
      showTime() ? prev.getHours() : 0,
      showTime() ? prev.getMinutes() : 0,
      showTime() ? prev.getSeconds() : 0,
    );
    if (needConfirm()) {
      draftDate.set(merged);
      viewDate.set(merged);
    } else {
      commitDate(merged, true);
    }
  };

  const handleTimePart = (part: "h" | "m" | "s" | "ampm", val: number | "AM" | "PM") => {
    const base = new Date((activeDate() ?? new Date()).getTime());
    if (part === "h") {
      const num = Number(val);
      if (timeOpts().use12Hours) {
        const isPM = base.getHours() >= 12;
        base.setHours(isPM ? (num % 12) + 12 : num % 12);
      } else {
        base.setHours(num);
      }
    } else if (part === "m") {
      base.setMinutes(Number(val));
    } else if (part === "s") {
      base.setSeconds(Number(val));
    } else if (part === "ampm") {
      const h = base.getHours() % 12;
      base.setHours(val === "PM" ? h + 12 : h);
    }
    if (needConfirm()) draftDate.set(base);
    else commitDate(base, false);
  };

  const placeholderText = () => {
    if (props.placeholder) return props.placeholder;
    const dp = locale().DatePicker;
    switch (pickerMode()) {
      case "year": return dp.yearPlaceholder;
      case "quarter": return dp.quarterPlaceholder;
      case "month": return dp.monthPlaceholder;
      case "week": return dp.weekPlaceholder;
      default: return dp.placeholder;
    }
  };

  const displayStr = () => formatPickerValue(selectedDate(), pickerMode(), props.format, props.showTime);
  const canClear = () => Boolean((props.allowClear ?? true) && !mergedDisabled() && selectedDate());

  const controlHeight = () => resolveControlHeight(mergedSize(), token());
  const fontSize = () => resolveControlFontSize(mergedSize(), token());

  const controlRadius = () => resolveControlRadius(mergedSize(), mergedVariant(), token());

  return (
    <View
      ref={(r) => {
        triggerRef = r;
      }}
      role="combobox"
      focusable={!mergedDisabled()}
      accessibilityState={{ expanded: open(), disabled: mergedDisabled() }}
      onFocus={() => focused.set(true)}
      onBlur={() => {
        focused.set(false);
        formCtx.onFieldBlur?.();
      }}
      onKeyDown={
        mergedDisabled()
          ? undefined
          : (e) => {
              if (e.key === "ArrowDown") {
                if (!open()) setOpen(true);
              } else if (e.key === "Escape" && open()) {
                setOpen(false);
              }
            }
      }
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => {
        if (suppressNextPress) {
          suppressNextPress = false;
          return;
        }
        setOpen(!open());
      }}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          height: controlHeight(),
          paddingHorizontal: mergedSize() === "small" ? 7 : 11,
          minWidth: showTime() ? 190 : 149,
          gap: 6,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
          transitionProperty: "colors",
          transitionDuration: motionDuration(token(), 200),
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), open() || focused(), hovered(), mergedDisabled(), controlRadius()),
        props.style,
        semantic().styles.root,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View class={semantic().classes.prefix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.prefix)}>
          {renderTintedNode(props.prefix, () => token().colorTextSecondary, { fontSize: fontSize(), color: token().colorTextSecondary })}
        </View>
      </If>

      <Text
        class={semantic().classes.input}
        style={mergeStyles(
          {
            flex: 1,
            fontSize: fontSize(),
            numberOfLines: 1,
            color: displayStr()
              ? mergedDisabled()
                ? token().colorTextDisabled
                : token().colorText
              : token().colorTextPlaceholder,
          } as TextStyle,
          semantic().styles.input as StyleProp<TextStyle>,
        )}
      >
        {displayStr() || placeholderText()}
      </Text>

      <If when={formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)}>
        <View style={{ flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
          {() => formCtx.feedbackIcon!()}
        </View>
      </If>

      <If
        when={canClear() && (hovered() || open())}
        else={
          <View class={semantic().classes.suffix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.suffix)}>
            {props.suffix ?? props.suffixIcon ?? (
              <Calendar size={14} color={token().colorTextQuaternary} />
            )}
          </View>
        }
      >
        <View
          accessibilityLabel="Clear"
          onMouseEnter={() => clearHovered.set(true)}
          onMouseLeave={() => clearHovered.set(false)}
          onPress={() => {
            suppressNextPress = true;
            queueMicrotask(() => {
              suppressNextPress = false;
            });
            commitDate(null, false);
            props.onClear?.();
          }}
          style={{ flexShrink: 0, cursor: "pointer" }}
        >
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <CloseCircleFilled size={14} color={clearHovered() ? token().colorIcon : token().colorTextQuaternary} />
          )}
        </View>
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
        motion="slide"
        duration={200}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <View
          class={semantic().classes.popup}
          style={mergeStyles(
            {
              flexDirection: "row",
              backgroundColor: token().colorBgElevated,
              borderRadius: token().borderRadiusLG,
              boxShadow: token().boxShadowSecondary,
              overflow: "hidden",
            },
            semantic().styles.popup,
          )}
        >
          <If when={props.presets && props.presets.length > 0}>
            <Scroll
              style={{
                width: 120,
                padding: 8,
                borderRightWidth: 1,
                borderRightColor: token().colorSplit,
              }}
            >
              <Each of={props.presets ?? []} key="index">
                {(preset) => (
                  <View
                    onPress={() => {
                      const pVal = preset().value;
                      const raw = typeof pVal === "function" ? pVal() : pVal;
                      const d = parseDate(raw);
                      if (d && !props.disabledDate?.(d)) {
                        commitDate(d, true);
                      }
                    }}
                    hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 5,
                      borderRadius: token().borderRadiusSM,
                      marginBottom: 2,
                      cursor: "pointer",
                    }}
                  >
                    {renderNode(preset().label, { fontSize: token().fontSizeSM, color: token().colorText })}
                  </View>
                )}
              </Each>
            </Scroll>
          </If>

          <View>
            <View style={{ flexDirection: "row" }}>
              <CalendarPanel
                baseMode={pickerMode()}
                panelMode={panelMode()}
                viewDate={viewDate()}
                selectedDate={activeDate()}
                disabledDate={props.disabledDate}
                onChangeView={(d) => {
                  viewDate.set(d);
                  props.onPanelChange?.(d, panelMode() === "decade" ? "year" : (panelMode() as PickerMode));
                }}
                onChangeMode={(m) => {
                  panelMode.set(m);
                  props.onPanelChange?.(viewDate(), m === "decade" ? "year" : m);
                }}
                onSelectDate={handleSelectDate}
              />

              <If when={showTime()}>
                <View style={{ paddingTop: 8, paddingRight: 4 }}>
                  <View style={{ height: 36, alignItems: "center", justifyContent: "center", borderBottomWidth: 1, borderBottomColor: token().colorSplit, marginBottom: 4 }}>
                    <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorText }}>
                      {formatDate(activeDate() ?? new Date(), timeOpts().format ?? (timeOpts().use12Hours ? "hh:mm:ss A" : "HH:mm:ss"))}
                    </Text>
                  </View>
                  <PickerTimeColumns
                    date={activeDate() ?? new Date()}
                    opts={timeOpts()}
                    disabledTime={props.disabledTime?.(activeDate())}
                    onPart={handleTimePart}
                  />
                </View>
              </If>
            </View>

            <If when={props.renderExtraFooter}>
              <View
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderTopWidth: 1,
                  borderTopColor: token().colorSplit,
                }}
              >
                {renderNode(props.renderExtraFooter?.(pickerMode()), { fontSize: token().fontSizeSM, color: token().colorText })}
              </View>
            </If>

            <If when={(props.showNow ?? (showTime() || (props.showToday ?? pickerMode() === "date"))) || needConfirm()}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent:
                    (props.showNow ?? (showTime() || (props.showToday ?? pickerMode() === "date"))) && needConfirm()
                      ? "space-between"
                      : needConfirm()
                        ? "flex-end"
                        : "center",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderTopWidth: 1,
                  borderTopColor: token().colorSplit,
                }}
              >
                <If when={props.showNow ?? (showTime() || (props.showToday ?? pickerMode() === "date"))}>
                  {(() => {
                    const isDateTimeDisabled = (d: Date) => {
                      if (props.disabledDate?.(d)) return true;
                      if (showTime() && props.disabledTime) {
                        const dt = props.disabledTime(d);
                        if (dt?.disabledHours?.().includes(d.getHours())) return true;
                        if (dt?.disabledMinutes?.(d.getHours()).includes(d.getMinutes())) return true;
                        if (dt?.disabledSeconds?.(d.getHours(), d.getMinutes()).includes(d.getSeconds())) return true;
                      }
                      return false;
                    };
                    const nowDisabled = () => isDateTimeDisabled(new Date());
                    return (
                      <Button
                        disabled={nowDisabled()}
                        onPress={() => {
                          const now = new Date();
                          if (isDateTimeDisabled(now)) return;
                          if (needConfirm()) {
                            batch(() => {
                              draftDate.set(now);
                              viewDate.set(now);
                            });
                          } else {
                            commitDate(now, true);
                          }
                        }}
                        style={{ cursor: nowDisabled() ? "not-allowed" : "pointer" }}
                      >
                        <Text style={{ fontSize: token().fontSize, color: nowDisabled() ? token().colorTextDisabled : token().colorPrimary }}>
                          {showTime() ? locale().DatePicker.now : locale().DatePicker.today}
                        </Text>
                      </Button>
                    );
                  })()}
                </If>
                <If when={needConfirm()}>
                  {(() => {
                    const okDisabled = () => {
                      const d = draftDate() ?? selectedDate();
                      if (!d) return false;
                      if (props.disabledDate?.(d)) return true;
                      if (showTime() && props.disabledTime) {
                        const dt = props.disabledTime(d);
                        if (dt?.disabledHours?.().includes(d.getHours())) return true;
                        if (dt?.disabledMinutes?.(d.getHours()).includes(d.getMinutes())) return true;
                        if (dt?.disabledSeconds?.(d.getHours(), d.getMinutes()).includes(d.getSeconds())) return true;
                      }
                      return false;
                    };
                    return (
                      <Button
                        disabled={okDisabled()}
                        onPress={() => {
                          if (okDisabled()) return;
                          const finalDate = draftDate() ?? selectedDate() ?? new Date();
                          props.onOk?.(finalDate);
                          commitDate(finalDate, true);
                        }}
                        style={{
                          backgroundColor: token().colorPrimary,
                          borderRadius: token().borderRadiusSM,
                          paddingHorizontal: 12,
                          height: 24,
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: okDisabled() ? 0.45 : 1,
                          cursor: okDisabled() ? "not-allowed" : "pointer",
                        }}
                      >
                        <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>
                          {locale().DatePicker.ok}
                        </Text>
                      </Button>
                    );
                  })()}
                </If>
              </View>
            </If>
          </View>
        </View>
      </PopupOverlay>
    </View>
  );
}

export function DateRangePicker(props: DateRangePickerProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  if (formCtx.registerFeedbackHost) {
    cleanup(formCtx.registerFeedbackHost());
  }

  const pickerMode = (): PickerMode => props.picker ?? "date";
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedVariant = () => resolveControlVariant(props.variant, props.bordered, config.variant());
  const mergedStatus = (): ValidateStatus => resolveControlStatus(props.status, formCtx.status());
  const startDisabled = () =>
    Array.isArray(props.disabled)
      ? Boolean(props.disabled[0])
      : Boolean(props.disabled ?? config.componentDisabled());
  const endDisabled = () =>
    Array.isArray(props.disabled)
      ? Boolean(props.disabled[1])
      : Boolean(props.disabled ?? config.componentDisabled());
  const isDisabled = () => startDisabled() && endDisabled();
  const showTime = () => Boolean(props.showTime && pickerMode() === "date");
  const timeOpts = (): ShowTimeOptions => (typeof props.showTime === "object" ? props.showTime : {});
  const needConfirm = () => Boolean(props.needConfirm ?? showTime());
  const offsetPanelView = (base: Date, dir: 1 | -1): Date => {
    const m = pickerMode();
    if (m === "year") return new Date(base.getFullYear() + dir * 10, base.getMonth(), 1);
    if (m === "month" || m === "quarter") return new Date(base.getFullYear() + dir, base.getMonth(), 1);
    return new Date(base.getFullYear(), base.getMonth() + dir, 1);
  };

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<RangeValue>(null, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined ? null : (fv as RangeValue);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue,
  });

  const parsedRange = computed<[Date | null, Date | null]>(() => {
    const v = mergedValue();
    if (!v) return [null, null];
    return [parseDate(v[0]), parseDate(v[1])];
  });

  const draftStart = signal<Date | null>(null);
  const draftEnd = signal<Date | null>(null);
  const hoverDate = signal<Date | null>(null);
  const selectingEnd = signal(false);
  const activeTimeSide = signal<"start" | "end">("start");

  const leftView = signal<Date>(new Date());
  const rightView = signal<Date>(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1));
  const leftMode = signal<InternalPanelMode>(pickerMode());
  const rightMode = signal<InternalPanelMode>(pickerMode());
  const hovered = signal(false);
  const focused = signal(false);
  const clearHovered = signal(false);
  let suppressNextPress = false;
  let triggerRef: ViewRef | null = null;

  const [open, setOpenState] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => props.onOpenChange?.(next),
  });

  const setOpen = (next: boolean) => {
    if (isDisabled() && next) return;
    if (next) {
      const [s, e] = parsedRange();
      const base = s ?? e ?? new Date();
      const startOnlyLocked = startDisabled() && !endDisabled();
      batch(() => {
        draftStart.set(s);
        draftEnd.set(e);
        selectingEnd.set(startOnlyLocked);
        activeTimeSide.set(startOnlyLocked ? "end" : "start");
        hoverDate.set(null);
        leftView.set(new Date(base.getFullYear(), base.getMonth(), 1));
        rightView.set(offsetPanelView(base, 1));
        leftMode.set(pickerMode());
        rightMode.set(pickerMode());
        setOpenState(next);
      });
      return;
    }
    formCtx.onFieldBlur?.();
    setOpenState(next);
  };

  const commitRange = (start: Date, end: Date, close = true) => {
    const canSwap = !startDisabled() && !endDisabled();
    const [a, b] = canSwap && start.getTime() > end.getTime() ? [end, start] : [start, end];
    setMergedValue([a, b]);
    const strs: [string, string] = [
      formatPickerValue(a, pickerMode(), props.format, props.showTime),
      formatPickerValue(b, pickerMode(), props.format, props.showTime),
    ];
    props.onChange?.([a, b], strs);
    formCtx.onFieldChange?.([a, b]);
    if (close) setOpen(false);
  };

  const handlePickDate = (d: Date) => {
    const mergeTime = (date: Date, prev: Date | null) =>
      showTime() && prev
        ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), prev.getHours(), prev.getMinutes(), prev.getSeconds())
        : date;
    if (startDisabled() && !endDisabled()) {
      const fixedS = draftStart() ?? parsedRange()[0];
      const nextE = mergeTime(d, draftEnd());
      batch(() => {
        draftEnd.set(nextE);
        activeTimeSide.set("end");
      });
      props.onCalendarChange?.([fixedS, nextE], [
        formatPickerValue(fixedS, pickerMode(), props.format, props.showTime),
        formatPickerValue(nextE, pickerMode(), props.format, props.showTime),
      ]);
      if (!needConfirm() && fixedS) commitRange(fixedS, nextE, true);
      return;
    }
    if (endDisabled() && !startDisabled()) {
      const fixedE = draftEnd() ?? parsedRange()[1];
      const nextS = mergeTime(d, draftStart());
      batch(() => {
        draftStart.set(nextS);
        activeTimeSide.set("start");
      });
      props.onCalendarChange?.([nextS, fixedE], [
        formatPickerValue(nextS, pickerMode(), props.format, props.showTime),
        formatPickerValue(fixedE, pickerMode(), props.format, props.showTime),
      ]);
      if (!needConfirm() && fixedE) commitRange(nextS, fixedE, true);
      return;
    }
    if (!selectingEnd()) {
      const nextS = mergeTime(d, draftStart());
      batch(() => {
        draftStart.set(nextS);
        draftEnd.set(null);
        selectingEnd.set(true);
        activeTimeSide.set("start");
      });
      props.onCalendarChange?.([nextS, null], [formatPickerValue(nextS, pickerMode(), props.format, props.showTime), ""]);
    } else {
      const s = draftStart() ?? d;
      const nextD = mergeTime(d, draftEnd());
      const [a, b] = s.getTime() <= nextD.getTime() ? [s, nextD] : [nextD, s];
      batch(() => {
        draftStart.set(a);
        draftEnd.set(b);
        selectingEnd.set(false);
        activeTimeSide.set("end");
      });
      props.onCalendarChange?.([a, b], [
        formatPickerValue(a, pickerMode(), props.format, props.showTime),
        formatPickerValue(b, pickerMode(), props.format, props.showTime),
      ]);
      if (!needConfirm()) {
        commitRange(a, b, true);
      }
    }
  };

  const handleRangeTimePart = (which: "start" | "end", part: "h" | "m" | "s" | "ampm", val: number | "AM" | "PM") => {
    const target = which === "start" ? draftStart : draftEnd;
    const base = new Date((target() ?? new Date()).getTime());
    if (part === "h") {
      const num = Number(val);
      if (timeOpts().use12Hours) {
        const isPM = base.getHours() >= 12;
        base.setHours(isPM ? (num % 12) + 12 : num % 12);
      } else {
        base.setHours(num);
      }
    } else if (part === "m") {
      base.setMinutes(Number(val));
    } else if (part === "s") {
      base.setSeconds(Number(val));
    } else if (part === "ampm") {
      const h = base.getHours() % 12;
      base.setHours(val === "PM" ? h + 12 : h);
    }
    target.set(base);
    if (!needConfirm() && draftStart() && draftEnd()) {
      commitRange(draftStart()!, draftEnd()!, false);
    }
  };

  const startStr = () => formatPickerValue(parsedRange()[0], pickerMode(), props.format, props.showTime);
  const endStr = () => formatPickerValue(parsedRange()[1], pickerMode(), props.format, props.showTime);
  const ph = (): [string, string] => props.placeholder ?? locale().DatePicker.rangePlaceholder;
  const canClear = () => Boolean((props.allowClear ?? true) && !isDisabled() && (parsedRange()[0] || parsedRange()[1]));

  const controlHeight = () => resolveControlHeight(mergedSize(), token());
  const fontSize = () => resolveControlFontSize(mergedSize(), token());

  const controlRadius = () => resolveControlRadius(mergedSize(), mergedVariant(), token());

  return (
    <View
      ref={(r) => {
        triggerRef = r;
      }}
      role="combobox"
      focusable={!isDisabled()}
      accessibilityState={{ expanded: open(), disabled: isDisabled() }}
      onFocus={() => focused.set(true)}
      onBlur={() => {
        focused.set(false);
        formCtx.onFieldBlur?.();
      }}
      onKeyDown={
        isDisabled()
          ? undefined
          : (e) => {
              if (e.key === "ArrowDown") {
                if (!open()) setOpen(true);
              } else if (e.key === "Escape" && open()) {
                setOpen(false);
              }
            }
      }
      class={cx(props.rootClass, props.class)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => {
        if (suppressNextPress) {
          suppressNextPress = false;
          return;
        }
        setOpen(!open());
      }}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          height: controlHeight(),
          paddingHorizontal: mergedSize() === "small" ? 7 : 11,
          minWidth: 288,
          gap: 6,
          cursor: isDisabled() ? "not-allowed" : "pointer",
          transitionProperty: "colors",
          transitionDuration: 200,
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), open() || focused(), hovered(), isDisabled(), controlRadius()),
        props.style,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View style={{ flexShrink: 0 }}>
          {renderTintedNode(props.prefix, () => token().colorTextSecondary, { fontSize: fontSize(), color: token().colorTextSecondary })}
        </View>
      </If>

      <Text
        style={{
          flex: 1,
          fontSize: fontSize(),
          numberOfLines: 1,
          color: startStr() ? (startDisabled() ? token().colorTextDisabled : token().colorText) : token().colorTextPlaceholder,
        }}
      >
        {startStr() || ph()[0]}
      </Text>

      <View style={{ flexShrink: 0 }}>
        {props.separator !== undefined
          ? renderNode(props.separator, { color: token().colorTextQuaternary })
          : <SwapRight size={14} color={token().colorTextQuaternary} />}
      </View>

      <Text
        style={{
          flex: 1,
          fontSize: fontSize(),
          numberOfLines: 1,
          color: endStr() ? (endDisabled() ? token().colorTextDisabled : token().colorText) : token().colorTextPlaceholder,
        }}
      >
        {endStr() || ph()[1]}
      </Text>

      <If when={formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)}>
        <View style={{ flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
          {() => formCtx.feedbackIcon!()}
        </View>
      </If>

      <If
        when={canClear() && (hovered() || open()) && !startDisabled() && !endDisabled()}
        else={
          <View style={{ flexShrink: 0 }}>
            {props.suffix ?? props.suffixIcon ?? <Calendar size={14} color={token().colorTextQuaternary} />}
          </View>
        }
      >
        <View
          accessibilityLabel="Clear"
          onMouseEnter={() => clearHovered.set(true)}
          onMouseLeave={() => clearHovered.set(false)}
          onPress={() => {
            suppressNextPress = true;
            queueMicrotask(() => {
              suppressNextPress = false;
            });
            setMergedValue(null);
            props.onChange?.(null, ["", ""]);
            formCtx.onFieldChange?.(null);
            props.onClear?.();
          }}
          style={{ flexShrink: 0, cursor: "pointer" }}
        >
          {typeof props.allowClear === "object" && props.allowClear.clearIcon
            ? renderTintedNode(props.allowClear.clearIcon, () => (clearHovered() ? token().colorIcon : token().colorTextQuaternary))
            : <CloseCircleFilled size={14} color={clearHovered() ? token().colorIcon : token().colorTextQuaternary} />}
        </View>
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
        motion="slide"
        duration={200}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <View
          style={{
            flexDirection: "row",
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
            overflow: "hidden",
          }}
        >
          <If when={props.presets && props.presets.length > 0}>
            <Scroll
              style={{
                width: 120,
                paddingVertical: 8,
                paddingHorizontal: 6,
                borderRightWidth: 1,
                borderRightColor: token().colorSplit,
              }}
            >
              <Each of={props.presets ?? []} key="index">
                {(preset) => (
                  <View
                    onPress={() => {
                      const pVal = preset().value;
                      const raw = typeof pVal === "function" ? pVal() : pVal;
                      const s = parseDate(raw[0]);
                      const e = parseDate(raw[1]);
                      if (s && e && !props.disabledDate?.(s) && !props.disabledDate?.(e)) {
                        commitRange(s, e, true);
                      }
                    }}
                    hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                    style={{ paddingHorizontal: 8, paddingVertical: 5, borderRadius: token().borderRadiusSM, marginBottom: 2, cursor: "pointer" }}
                  >
                    {renderNode(preset().label, { fontSize: token().fontSizeSM, color: token().colorText })}
                  </View>
                )}
              </Each>
            </Scroll>
          </If>

          <View>
            <View style={{ flexDirection: "row" }}>
              <CalendarPanel
                baseMode={pickerMode()}
                panelMode={leftMode()}
                viewDate={leftView()}
                selectedDate={null}
                rangeStart={open() ? draftStart() : parsedRange()[0]}
                rangeEnd={open() ? draftEnd() : parsedRange()[1]}
                hoverDate={selectingEnd() ? hoverDate() : null}
                disabledDate={props.disabledDate}
                hidePrevNext="next"
                onChangeView={(d) => {
                  leftView.set(d);
                  rightView.set(offsetPanelView(d, 1));
                  props.onPanelChange?.([d, rightView()], [pickerMode(), pickerMode()]);
                }}
                onChangeMode={(m) => {
                  leftMode.set(m);
                  props.onPanelChange?.(
                    [leftView(), rightView()],
                    [m === "decade" ? "year" : m, rightMode() === "decade" ? "year" : (rightMode() as PickerMode)],
                  );
                }}
                onSelectDate={handlePickDate}
                onHoverDate={(d) => hoverDate.set(d)}
              />
              <View style={{ width: 1, backgroundColor: token().colorSplit }} />
              <CalendarPanel
                baseMode={pickerMode()}
                panelMode={rightMode()}
                viewDate={rightView()}
                selectedDate={null}
                rangeStart={open() ? draftStart() : parsedRange()[0]}
                rangeEnd={open() ? draftEnd() : parsedRange()[1]}
                hoverDate={selectingEnd() ? hoverDate() : null}
                disabledDate={props.disabledDate}
                hidePrevNext="prev"
                onChangeView={(d) => {
                  rightView.set(d);
                  leftView.set(offsetPanelView(d, -1));
                  props.onPanelChange?.([leftView(), d], [pickerMode(), pickerMode()]);
                }}
                onChangeMode={(m) => {
                  rightMode.set(m);
                  props.onPanelChange?.(
                    [leftView(), rightView()],
                    [leftMode() === "decade" ? "year" : (leftMode() as PickerMode), m === "decade" ? "year" : m],
                  );
                }}
                onSelectDate={handlePickDate}
                onHoverDate={(d) => hoverDate.set(d)}
              />
              <If when={showTime()}>
                <View style={{ borderLeftWidth: 1, borderLeftColor: token().colorSplit, paddingTop: 6 }}>
                  <View style={{ flexDirection: "row", paddingHorizontal: 6, paddingBottom: 6, gap: 4, borderBottomWidth: 1, borderBottomColor: token().colorSplit, justifyContent: "space-between" }}>
                    <View
                      role="button"
                      onPress={() => { if (!startDisabled()) activeTimeSide.set("start"); }}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        paddingVertical: 2,
                        paddingHorizontal: 6,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: activeTimeSide() === "start" ? token().colorPrimaryBg : "transparent",
                        cursor: startDisabled() ? "not-allowed" : "pointer",
                      }}
                    >
                      <Text style={{ fontSize: token().fontSizeSM, fontWeight: activeTimeSide() === "start" ? "600" : "400", color: startDisabled() ? token().colorTextDisabled : activeTimeSide() === "start" ? token().colorPrimary : token().colorText }}>
                        {formatDate(draftStart() ?? new Date(), timeOpts().format ?? (timeOpts().use12Hours ? "hh:mm:ss A" : "HH:mm:ss"))}
                      </Text>
                    </View>
                    <View
                      role="button"
                      onPress={() => { if (!endDisabled()) activeTimeSide.set("end"); }}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        paddingVertical: 2,
                        paddingHorizontal: 6,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: activeTimeSide() === "end" ? token().colorPrimaryBg : "transparent",
                        cursor: endDisabled() ? "not-allowed" : "pointer",
                      }}
                    >
                      <Text style={{ fontSize: token().fontSizeSM, fontWeight: activeTimeSide() === "end" ? "600" : "400", color: endDisabled() ? token().colorTextDisabled : activeTimeSide() === "end" ? token().colorPrimary : token().colorText }}>
                        {formatDate(draftEnd() ?? new Date(), timeOpts().format ?? (timeOpts().use12Hours ? "hh:mm:ss A" : "HH:mm:ss"))}
                      </Text>
                    </View>
                  </View>
                  <PickerTimeColumns
                    date={(activeTimeSide() === "start" ? draftStart() : draftEnd()) ?? new Date()}
                    opts={timeOpts()}
                    disabledTime={props.disabledTime?.(activeTimeSide() === "start" ? draftStart() : draftEnd(), activeTimeSide())}
                    onPart={(part, val) => handleRangeTimePart(activeTimeSide(), part, val)}
                  />
                </View>
              </If>
            </View>

            <If when={needConfirm() || props.renderExtraFooter}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderTopWidth: 1,
                  borderTopColor: token().colorSplit,
                }}
              >
                <View>
                  {props.renderExtraFooter
                    ? renderNode(props.renderExtraFooter(pickerMode()), { fontSize: token().fontSizeSM, color: token().colorText })
                    : null}
                </View>
                <If when={needConfirm()}>
                  {(() => {
                    const isEndPointDisabled = (d: Date | null, side: "start" | "end") => {
                      if (!d) return true;
                      if (props.disabledDate?.(d)) return true;
                      if (showTime() && props.disabledTime) {
                        const dt = props.disabledTime(d, side);
                        if (dt?.disabledHours?.().includes(d.getHours())) return true;
                        if (dt?.disabledMinutes?.(d.getHours()).includes(d.getMinutes())) return true;
                        if (dt?.disabledSeconds?.(d.getHours(), d.getMinutes()).includes(d.getSeconds())) return true;
                      }
                      return false;
                    };
                    const okDisabled = () =>
                      isEndPointDisabled(draftStart(), "start") || isEndPointDisabled(draftEnd(), "end");
                    return (
                      <Button
                        disabled={okDisabled()}
                        onPress={() => {
                          if (okDisabled()) return;
                          const s = draftStart();
                          const e = draftEnd();
                          if (s && e) {
                            props.onOk?.([s, e]);
                            commitRange(s, e, true);
                          }
                        }}
                        style={{
                          backgroundColor: token().colorPrimary,
                          borderRadius: token().borderRadiusSM,
                          paddingHorizontal: 12,
                          height: 24,
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: okDisabled() ? 0.45 : 1,
                          cursor: okDisabled() ? "not-allowed" : "pointer",
                        }}
                      >
                        <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>
                          {locale().DatePicker.ok}
                        </Text>
                      </Button>
                    );
                  })()}
                </If>
              </View>
            </If>
          </View>
        </View>
      </PopupOverlay>
    </View>
  );
}

export function DateWeekPicker(props: Omit<DatePickerProps, "picker">): JSX.Element {
  return <DatePickerComponent {...props} picker="week" />;
}
export function DateMonthPicker(props: Omit<DatePickerProps, "picker">): JSX.Element {
  return <DatePickerComponent {...props} picker="month" />;
}
export function DateQuarterPicker(props: Omit<DatePickerProps, "picker">): JSX.Element {
  return <DatePickerComponent {...props} picker="quarter" />;
}
export function DateYearPicker(props: Omit<DatePickerProps, "picker">): JSX.Element {
  return <DatePickerComponent {...props} picker="year" />;
}

export const DatePicker = Object.assign(DatePickerComponent, {
  RangePicker: DateRangePicker,
  WeekPicker: DateWeekPicker,
  MonthPicker: DateMonthPicker,
  QuarterPicker: DateQuarterPicker,
  YearPicker: DateYearPicker,
});

export default DatePicker;
