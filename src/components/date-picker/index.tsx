import { Button } from "nsh/base";
import { batch, Scroll, Text, View, computed, signal } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { getControlFrameStyle, PopupOverlay, resolveControlFontSize, resolveControlHeight, resolveControlRadius, resolveControlStatus, resolveControlVariant } from "../_internal";
import { buildCalendarMonth, formatDate, getQuarter, getWeekOfYear, isDateInRange, isSameDay, isSameMonth, isSameYear, pad2, parseDate, type DateInput } from "../_utils/date";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { Calendar, CloseCircleFilled, DoubleLeft, DoubleRight, Left, Right, SwapRight } from "../_icons";
import type { PickerMode, ShowTimeOptions, DatePickerProps, RangeValue, DateRangePickerProps } from "./types";

export type { PickerMode, ShowTimeOptions, DatePresetItem, DatePickerSemanticName, DatePickerProps, RangeValue, DateRangePickerProps } from "./types";

type InternalPanelMode = PickerMode | "decade";

function defaultFormatForPicker(picker: PickerMode, showTime?: boolean | ShowTimeOptions): string {
  switch (picker) {
    case "year": return "YYYY";
    case "quarter": return "YYYY-[Q]Q";
    case "month": return "YYYY-MM";
    case "week": return "YYYY-wo";
    default: return showTime ? "YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD";
  }
}

function formatPickerValue(d: Date | null, picker: PickerMode, fmt?: string, showTime?: boolean | ShowTimeOptions): string {
  if (!d) return "";
  if (fmt) {
    return formatDate(d, fmt.replace(/\[Q\]/g, "Q"));
  }
  if (picker === "week") return `${d.getFullYear()}-${pad2(getWeekOfYear(d))}W`;
  if (picker === "quarter") return `${d.getFullYear()}-Q${getQuarter(d)}`;
  return formatDate(d, defaultFormatForPicker(picker, showTime));
}

function isSameWeek(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && getWeekOfYear(a) === getWeekOfYear(b);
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
  onSelect: (v: number) => void;
}): JSX.Element {
  const { token } = useToken();
  return (
    <Scroll style={{ width: 56, height: 224, paddingVertical: 4, borderLeftWidth: 1, borderLeftColor: token().colorSplit }}>
      <Each of={props.values} key={(v) => v}>
        {(v) => {
          const active = () => props.selected === v();
          return (
            <View
              onPress={() => props.onSelect(v())}
              hoverStyle={active() ? undefined : { backgroundColor: token().controlItemBgHover }}
              style={{
                height: 28,
                marginHorizontal: 4,
                borderRadius: token().borderRadiusSM,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: active() ? token().controlItemBgActive : "transparent",
                cursor: "pointer",
                transitionProperty: "background-color",
                transitionDuration: 200,
              }}
            >
              <Text
                style={{
                  fontSize: token().fontSize,
                  color: token().colorText,
                  fontWeight: "400",
                }}
              >
                {pad2(v())}
              </Text>
            </View>
          );
        }}
      </Each>
    </Scroll>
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
    <View style={{ width: 288, paddingHorizontal: 18, paddingTop: 0, paddingBottom: 8 }}>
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
              onPress={() => shiftYear(props.panelMode === "decade" || props.panelMode === "year" ? -10 : -1)}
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
          <If when={props.panelMode === "decade" || props.panelMode === "year"}>
            <Text style={{ fontSize: token().fontSize, fontWeight: "600", color: token().colorText }}>
              {`${decadeStart()}-${decadeStart() + 9}`}
            </Text>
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
              onPress={() => shiftYear(props.panelMode === "decade" || props.panelMode === "year" ? 10 : 1)}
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
                const first = weekCells()[0]?.date ?? null;
                return (
                  isSameWeek(props.selectedDate, first) ||
                  isSameWeek(props.rangeStart ?? null, first) ||
                  isSameWeek(props.rangeEnd ?? null, first)
                );
              };
              return (
                <View
                  style={{
                    flexDirection: "row",
                    marginBottom: 2,
                    borderRadius: props.panelMode === "week" ? token().borderRadiusSM : 0,
                    backgroundColor: isSelectedWeek() ? token().colorPrimaryBg : "transparent",
                  }}
                >
                  <If when={props.panelMode === "week"}>
                    <View style={{ width: 32, height: 28, alignItems: "center", justifyContent: "center" }}>
                      <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextTertiary }}>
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
                              hoverStyle={disabled() || isSel() ? undefined : { backgroundColor: token().controlItemBgHover }}
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: token().borderRadiusSM,
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: isSel()
                                  ? disabled()
                                    ? token().colorFillSecondary
                                    : token().colorPrimary
                                  : "transparent",
                                borderWidth: cell().isToday && !isSel() ? 1 : 0,
                                borderStyle: "solid",
                                borderColor: disabled() ? token().colorTextDisabled : token().colorPrimary,
                                transitionProperty: "background-color",
                                transitionDuration: 200,
                              }}
                            >
                              <Text
                                style={{
                                  fontSize: token().fontSize,
                                  color: disabled()
                                    ? token().colorTextDisabled
                                    : isSel()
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
              return (
                <View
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
                  <Text style={{ fontSize: token().fontSize, color: disabled() ? token().colorTextDisabled : active() ? "#ffffff" : token().colorText }}>
                    {`Q${q()}`}
                  </Text>
                </View>
              );
            }}
          </Each>
        </View>
      </If>

      {/* Year / Decade grid */}
      <If when={props.panelMode === "year" || props.panelMode === "decade"}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", paddingVertical: 8 }}>
          <Each of={yearList()} key={(y) => y}>
            {(y) => {
              const inDecade = () => y() >= decadeStart() && y() <= decadeStart() + 9;
              const d = () => new Date(y(), month(), 1);
              const active = () => isSameYear(props.selectedDate, d()) || isSameYear(props.rangeStart, d()) || isSameYear(props.rangeEnd, d());
              const disabled = () => Boolean(props.disabledDate?.(d()));
              return (
                <View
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

  const handleTimePart = (part: "h" | "m" | "s", val: number) => {
    const base = new Date((activeDate() ?? new Date()).getTime());
    if (part === "h") base.setHours(val);
    if (part === "m") base.setMinutes(val);
    if (part === "s") base.setSeconds(val);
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
          transitionProperty: "all",
          transitionDuration: 200,
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), open(), hovered(), mergedDisabled(), controlRadius()),
        props.style,
        semantic().styles.root,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View class={semantic().classes.prefix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.prefix)}>
          {renderNode(props.prefix, { fontSize: fontSize(), color: token().colorTextSecondary })}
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

      <If
        when={canClear() && hovered()}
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
                      if (d) {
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
                      {formatDate(activeDate() ?? new Date(), timeOpts().format ?? "HH:mm:ss")}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row" }}>
                    <MiniTimeColumn
                      values={stepArray(24, timeOpts().hourStep)}
                      selected={(activeDate() ?? new Date()).getHours()}
                      onSelect={(v) => handleTimePart("h", v)}
                    />
                    <MiniTimeColumn
                      values={stepArray(60, timeOpts().minuteStep)}
                      selected={(activeDate() ?? new Date()).getMinutes()}
                      onSelect={(v) => handleTimePart("m", v)}
                    />
                    <MiniTimeColumn
                      values={stepArray(60, timeOpts().secondStep)}
                      selected={(activeDate() ?? new Date()).getSeconds()}
                      onSelect={(v) => handleTimePart("s", v)}
                    />
                  </View>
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

            <If when={(props.showToday ?? (pickerMode() === "date" && !showTime())) || showTime() || props.showNow || needConfirm()}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: showTime() || needConfirm() ? "space-between" : "center",
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderTopWidth: 1,
                  borderTopColor: token().colorSplit,
                }}
              >
                <If when={props.showNow ?? (showTime() || (props.showToday ?? pickerMode() === "date"))}>
                  <Button
                    onPress={() => {
                      const now = new Date();
                      if (props.disabledDate?.(now)) return;
                      if (needConfirm()) {
                        draftDate.set(now);
                      } else {
                        commitDate(now, true);
                      }
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <Text style={{ fontSize: token().fontSize, color: token().colorPrimary }}>
                      {showTime() ? locale().DatePicker.now : locale().DatePicker.today}
                    </Text>
                  </Button>
                </If>
                <If when={needConfirm()}>
                  <Button
                    onPress={() => {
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
                      cursor: "pointer",
                    }}
                  >
                    <Text style={{ fontSize: token().fontSizeSM, color: "#ffffff" }}>
                      {locale().DatePicker.ok}
                    </Text>
                  </Button>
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

  const leftView = signal<Date>(new Date());
  const rightView = signal<Date>(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1));
  const leftMode = signal<InternalPanelMode>(pickerMode());
  const rightMode = signal<InternalPanelMode>(pickerMode());
  const hovered = signal(false);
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
      const base = s ?? new Date();
      batch(() => {
        draftStart.set(s);
        draftEnd.set(e);
        selectingEnd.set(false);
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
    const [a, b] = start.getTime() <= end.getTime() ? [start, end] : [end, start];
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
    if (!selectingEnd()) {
      batch(() => {
        draftStart.set(d);
        draftEnd.set(null);
        selectingEnd.set(true);
      });
      props.onCalendarChange?.([d, null], [formatPickerValue(d, pickerMode(), props.format), ""]);
    } else {
      const s = draftStart() ?? d;
      const [a, b] = s.getTime() <= d.getTime() ? [s, d] : [d, s];
      batch(() => {
        draftStart.set(a);
        draftEnd.set(b);
        selectingEnd.set(false);
      });
      props.onCalendarChange?.([a, b], [
        formatPickerValue(a, pickerMode(), props.format),
        formatPickerValue(b, pickerMode(), props.format),
      ]);
      if (!props.needConfirm) {
        commitRange(a, b, true);
      }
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
          transitionProperty: "all",
          transitionDuration: 200,
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), open(), hovered(), isDisabled(), controlRadius()),
        props.style,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View style={{ flexShrink: 0 }}>
          {renderNode(props.prefix, { fontSize: fontSize(), color: token().colorTextSecondary })}
        </View>
      </If>

      <Text
        style={{
          flex: 1,
          fontSize: fontSize(),
          numberOfLines: 1,
          color: startStr() ? (isDisabled() ? token().colorTextDisabled : token().colorText) : token().colorTextPlaceholder,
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
          color: endStr() ? (isDisabled() ? token().colorTextDisabled : token().colorText) : token().colorTextPlaceholder,
        }}
      >
        {endStr() || ph()[1]}
      </Text>

      <If
        when={canClear() && (hovered() || open()) && !startDisabled() && !endDisabled()}
        else={
          <View style={{ flexShrink: 0 }}>
            {props.suffix ?? props.suffixIcon ?? <Calendar size={14} color={token().colorTextQuaternary} />}
          </View>
        }
      >
        <View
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
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <CloseCircleFilled size={14} color={token().colorTextQuaternary} />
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
                      if (s && e) commitRange(s, e, true);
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
                onChangeMode={(m) => leftMode.set(m)}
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
                onChangeMode={(m) => rightMode.set(m)}
                onSelectDate={handlePickDate}
                onHoverDate={(d) => hoverDate.set(d)}
              />
            </View>

            <If when={props.needConfirm || props.renderExtraFooter}>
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
                <If when={props.needConfirm}>
                  <Button
                    disabled={!draftStart() || !draftEnd()}
                    onPress={() => {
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
                      opacity: draftStart() && draftEnd() ? 1 : 0.45,
                      cursor: draftStart() && draftEnd() ? "pointer" : "not-allowed",
                    }}
                  >
                    <Text style={{ fontSize: token().fontSizeSM, color: "#ffffff" }}>
                      {locale().DatePicker.ok}
                    </Text>
                  </Button>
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
