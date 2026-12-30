import { computed, Scroll, signal, Text, View } from "nsh";
import type { JSX } from "nsh";
import { buildCalendarMonth, isSameDay, isSameMonth, pad2, parseDate, type CalendarCellData } from "../_utils/date";
import { useMergedState } from "../_hooks";
import { motionDuration, PopupOverlay } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useLocale } from "../config-provider";
import { Down } from "../_icons";
import { useToken } from "../../theme";
import type { CalendarMode, SelectInfo, CalendarProps } from "./types";

export type { CalendarMode, CalendarSemanticName, SelectInfo, CellRenderInfo, HeaderRender, CalendarProps, CalendarRef } from "./types";

const YEAR_ROWS: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [9, 10, 11],
];

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function Calendar(props: CalendarProps): JSX.Element {
  const { token } = useToken();
  const globalLocale = useLocale();

  const today = new Date();
  const [rawValue, setRawValue] = useMergedState<Date>(() => parseDate(props.defaultValue) ?? today, {
    value: () => (props.value !== undefined ? (parseDate(props.value) ?? today) : undefined),
    defaultValue: () => (props.defaultValue !== undefined ? (parseDate(props.defaultValue) ?? today) : undefined),
  });

  const [mode, setMode] = useMergedState<CalendarMode>("month", {
    value: () => props.mode,
    onChange: (next) => props.onPanelChange?.(rawValue(), next),
  });

  const yearOpen = signal(false);
  const monthOpen = signal(false);
  const yearBtnRef = signal<import("nsh").ViewRef | null>(null);
  const monthBtnRef = signal<import("nsh").ViewRef | null>(null);

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const fullscreen = () => props.fullscreen !== false;
  const calLocale = computed(() => ({ ...globalLocale().Calendar, ...(props.locale ?? {}) }));

  const minDate = computed(() => (props.validRange?.[0] ? parseDate(props.validRange[0]) : null));
  const maxDate = computed(() => (props.validRange?.[1] ? parseDate(props.validRange[1]) : null));

  const isDateDisabled = (d: Date): boolean => {
    const t = startOfDay(d);
    const min = minDate();
    const max = maxDate();
    if (min && t < startOfDay(min)) return true;
    if (max && t > startOfDay(max)) return true;
    return Boolean(props.disabledDate?.(d));
  };

  const isMonthDisabled = (year: number, month: number): boolean => {
    const min = minDate();
    const max = maxDate();
    if (min && (year < min.getFullYear() || (year === min.getFullYear() && month < min.getMonth()))) {
      return true;
    }
    if (max && (year > max.getFullYear() || (year === max.getFullYear() && month > max.getMonth()))) {
      return true;
    }
    return false;
  };

  const clampToValidRange = (d: Date): Date => {
    const min = minDate();
    const max = maxDate();
    if (min && startOfDay(d) < startOfDay(min)) return new Date(min.getTime());
    if (max && startOfDay(d) > startOfDay(max)) return new Date(max.getTime());
    return d;
  };

  const commitValue = (next: Date, source: SelectInfo["source"], panelChanged = false) => {
    const prev = rawValue();
    setRawValue(next);
    props.onSelect?.(next, { source });
    if (!isSameDay(prev, next)) {
      props.onChange?.(next);
    }
    if (panelChanged || !isSameMonth(prev, next)) {
      props.onPanelChange?.(next, mode());
    }
  };

  const changeMode = (nextMode: CalendarMode) => {
    if (nextMode === mode()) return;
    setMode(nextMode);
  };

  const yearOptions = computed<number[]>(() => {
    const cur = rawValue().getFullYear();
    const start = minDate() ? minDate()!.getFullYear() : cur - 10;
    const end = maxDate() ? maxDate()!.getFullYear() : cur + 10;
    const out: number[] = [];
    for (let y = start; y <= end; y += 1) out.push(y);
    return out;
  });

  const monthRows = computed<CalendarCellData[][]>(() => {
    const d = rawValue();
    const flat = buildCalendarMonth(d.getFullYear(), d.getMonth(), 0);
    const rows: CalendarCellData[][] = [];
    for (let r = 0; r < 6; r += 1) {
      rows.push(flat.slice(r * 7, r * 7 + 7));
    }
    return rows;
  });

  const yearRows = () => YEAR_ROWS;

  const renderSelectButton = (
    label: () => string,
    openSig: typeof yearOpen,
    refSig: typeof yearBtnRef,
    onToggle: () => void,
  ) => (
    <View
      ref={(el) => refSig.set(el)}
      role="button"
      onPress={onToggle}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        height: fullscreen() ? token().controlHeight : token().controlHeightSM,
        paddingHorizontal: fullscreen() ? 11 : 7,
        borderRadius: fullscreen() ? token().borderRadius : token().borderRadiusSM,
        borderWidth: 1,
        borderColor: openSig() ? token().colorPrimary : token().colorBorder,
        backgroundColor: token().colorBgContainer,
        cursor: "pointer",
      }}
    >
      <Text style={{ fontSize: fullscreen() ? token().fontSize : token().fontSizeSM, color: token().colorText }}>
        {() => label()}
      </Text>
      <Down size={11} color={token().colorTextTertiary} />
    </View>
  );

  const renderDefaultHeader = () => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8,
        paddingVertical: 12,
        paddingHorizontal: fullscreen() ? 0 : 8,
        flexWrap: "wrap",
      }}
    >
      <View>
        {renderSelectButton(
          () => `${rawValue().getFullYear()}`,
          yearOpen,
          yearBtnRef,
          () => {
            monthOpen.set(false);
            yearOpen.set(!yearOpen());
          },
        )}
        <PopupOverlay
          open={yearOpen()}
          anchor={yearBtnRef()}
          placement="bottomLeft"
          offset={4}
          onPressOutside={() => yearOpen.set(false)}
          onCancel={() => yearOpen.set(false)}
        >
          <View
            style={{
              minWidth: 88,
              maxHeight: 220,
              borderRadius: token().borderRadiusLG,
              backgroundColor: token().colorBgElevated,
              boxShadow: token().boxShadowSecondary,
              borderWidth: token().isDark ? 1 : 0,
              borderColor: token().colorBorderSecondary,
              padding: 4,
              overflow: "hidden",
            }}
          >
            <Scroll style={{ maxHeight: 212 }}>
              <Each of={yearOptions()} key={(y) => y}>
                {(y) => {
                  const active = () => y() === rawValue().getFullYear();
                  return (
                    <View
                      role="option"
                      onPress={() => {
                        const cur = rawValue();
                        const rawNext = new Date(y(), cur.getMonth(), Math.min(cur.getDate(), new Date(y(), cur.getMonth() + 1, 0).getDate()));
                        const next = clampToValidRange(rawNext);
                        yearOpen.set(false);
                        commitValue(next, "year", true);
                      }}
                      hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: active() ? token().controlItemBgActive : "transparent",
                        cursor: "pointer",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: token().fontSize,
                          color: active() ? token().colorPrimary : token().colorText,
                          fontWeight: active() ? "600" : "400",
                        }}
                      >
                        {String(y())}
                      </Text>
                    </View>
                  );
                }}
              </Each>
            </Scroll>
          </View>
        </PopupOverlay>
      </View>

      <If when={mode() === "month"}>
        <View>
          {renderSelectButton(
            () => calLocale().shortMonths[rawValue().getMonth()] ?? `${rawValue().getMonth() + 1}`,
            monthOpen,
            monthBtnRef,
            () => {
              yearOpen.set(false);
              monthOpen.set(!monthOpen());
            },
          )}
          <PopupOverlay
            open={monthOpen()}
            anchor={monthBtnRef()}
            placement="bottomLeft"
            offset={4}
            onPressOutside={() => monthOpen.set(false)}
            onCancel={() => monthOpen.set(false)}
          >
            <View
              style={{
                minWidth: 96,
                maxHeight: 240,
                borderRadius: token().borderRadiusLG,
                backgroundColor: token().colorBgElevated,
                boxShadow: token().boxShadowSecondary,
                borderWidth: token().isDark ? 1 : 0,
                borderColor: token().colorBorderSecondary,
                padding: 4,
                overflow: "hidden",
              }}
            >
              <Scroll style={{ maxHeight: 232 }}>
                <Each of={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]} key={(m) => m}>
                  {(m) => {
                    const active = () => m() === rawValue().getMonth();
                    const dis = () => isMonthDisabled(rawValue().getFullYear(), m());
                    return (
                      <View
                        role="option"
                        disabled={dis()}
                        onPress={
                          dis()
                            ? undefined
                            : () => {
                                const cur = rawValue();
                                const rawNext = new Date(
                                  cur.getFullYear(),
                                  m(),
                                  Math.min(cur.getDate(), new Date(cur.getFullYear(), m() + 1, 0).getDate()),
                                );
                                const next = clampToValidRange(rawNext);
                                monthOpen.set(false);
                                commitValue(next, "month", true);
                              }
                        }
                        hoverStyle={dis() ? undefined : { backgroundColor: token().controlItemBgHover }}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: token().borderRadiusSM,
                          backgroundColor: active() ? token().controlItemBgActive : "transparent",
                          cursor: dis() ? undefined : "pointer",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: token().fontSize,
                            color: dis()
                              ? token().colorTextDisabled
                              : active()
                                ? token().colorPrimary
                                : token().colorText,
                            fontWeight: active() ? "600" : "400",
                          }}
                        >
                          {calLocale().shortMonths[m()] ?? `${m() + 1}`}
                        </Text>
                      </View>
                    );
                  }}
                </Each>
              </Scroll>
            </View>
          </PopupOverlay>
        </View>
      </If>

      {/* Mode segmented toggle */}
      <View
        style={{
          flexDirection: "row",
          borderRadius: fullscreen() ? token().borderRadius : token().borderRadiusSM,
          overflow: "hidden",
        }}
      >
        {(["month", "year"] as CalendarMode[]).map((m, idx) => {
          const active = () => mode() === m;
          const r = () => (fullscreen() ? token().borderRadius : token().borderRadiusSM);
          return (
            <View
              role="button"
              focusable
              focusVisibleStyle={{
                outlineWidth: 2,
                outlineOffset: 1,
                outlineColor: token().colorPrimaryBorder,
                outlineStyle: "solid",
              }}
              hoverStyle={active() ? undefined : { backgroundColor: token().controlItemBgHover }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") changeMode(m); }}
              onPress={() => changeMode(m)}
              style={{
                height: fullscreen() ? 32 : 24,
                paddingHorizontal: fullscreen() ? 12 : 8,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                marginLeft: idx === 1 ? -1 : 0,
                zIndex: active() ? 1 : 0,
                borderTopLeftRadius: idx === 0 ? r() : 0,
                borderBottomLeftRadius: idx === 0 ? r() : 0,
                borderTopRightRadius: idx === 1 ? r() : 0,
                borderBottomRightRadius: idx === 1 ? r() : 0,
                borderColor: active() ? token().colorPrimary : token().colorBorder,
                backgroundColor: active() ? token().colorPrimaryBg : token().colorBgContainer,
                cursor: "pointer",
              }}
            >
              <Text
                style={{
                  fontSize: fullscreen() ? token().fontSize : token().fontSizeSM,
                  color: active() ? token().colorPrimary : token().colorText,
                  fontWeight: active() ? "500" : "400",
                }}
              >
                {m === "month" ? calLocale().month : calLocale().year}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles(
        {
          backgroundColor: token().colorBgContainer,
          borderRadius: fullscreen() ? 0 : token().borderRadiusLG,
          borderWidth: fullscreen() ? 0 : 1,
          borderColor: fullscreen() ? "transparent" : token().colorBorderSecondary,
          overflow: "hidden",
        },
        semantic().styles.root,
        props.style,
      )}
    >
      <View class={semantic().classes.header} style={semantic().styles.header}>
        <If when={Boolean(props.headerRender)} else={renderDefaultHeader()}>
          {() =>
            renderNode(
              props.headerRender!({
                value: rawValue(),
                type: mode(),
                onChange: (next) => commitValue(clampToValidRange(next), "customize", true),
                onTypeChange: changeMode,
              }),
            )
          }
        </If>
      </View>

      <View
        class={semantic().classes.body}
        style={mergeStyles(
          {
            paddingHorizontal: fullscreen() ? 0 : 8,
            paddingBottom: fullscreen() ? 0 : 8,
          },
          semantic().styles.body,
        )}
      >
        <If
          when={mode() === "month"}
          else={
            /* Year grid (4x3 months) */
            <View style={{ flexDirection: "column" }}>
              <Each of={yearRows()} key={(_, i) => i}>
                {(row) => (
                  <View style={{ flexDirection: "row" }}>
                    <Each of={row()} key={(m) => m}>
                      {(m) => {
                        const cellDate = () => new Date(rawValue().getFullYear(), m(), 1);
                        const selected = () => m() === rawValue().getMonth();
                        const isCurMonth = () =>
                          rawValue().getFullYear() === today.getFullYear() && m() === today.getMonth();
                        const disabled = () => isMonthDisabled(rawValue().getFullYear(), m());

                        const originLabel = (
                          <Text
                            style={{
                              fontSize: token().fontSize,
                              color: disabled()
                                ? token().colorTextDisabled
                                : selected()
                                  ? fullscreen()
                                    ? token().colorPrimary
                                    : token().colorTextLightSolid
                                  : token().colorText,
                              fontWeight: "400",
                            }}
                          >
                            {calLocale().shortMonths[m()] ?? `${m() + 1}`}
                          </Text>
                        );

                        const customFull = () => {
                          if (props.fullCellRender) {
                            return props.fullCellRender(cellDate(), {
                              originNode: originLabel,
                              today,
                              type: "month",
                            });
                          }
                          if (props.monthFullCellRender) return props.monthFullCellRender(cellDate());
                          return undefined;
                        };

                        const customInner = () => {
                          if (props.cellRender) {
                            return props.cellRender(cellDate(), {
                              originNode: fullscreen() ? null : originLabel,
                              today,
                              type: "month",
                            });
                          }
                          if (props.monthCellRender) return props.monthCellRender(cellDate());
                          return undefined;
                        };

                        return (
                          <View
                            class={semantic().classes.item}
                            disabled={disabled()}
                            focusable={!disabled()}
                            focusVisibleStyle={{
                              outlineWidth: 2,
                              outlineOffset: -1,
                              outlineColor: token().colorPrimaryBorder,
                              outlineStyle: "solid",
                            }}
                            onKeyDown={
                              disabled()
                                ? undefined
                                : (e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      const cur = rawValue();
                                      const next = clampToValidRange(
                                        new Date(
                                          cur.getFullYear(),
                                          m(),
                                          Math.min(cur.getDate(), new Date(cur.getFullYear(), m() + 1, 0).getDate()),
                                        ),
                                      );
                                      commitValue(next, "month", true);
                                    }
                                  }
                            }
                            onPress={
                              disabled()
                                ? undefined
                                : () => {
                                    const cur = rawValue();
                                    const next = clampToValidRange(
                                      new Date(
                                        cur.getFullYear(),
                                        m(),
                                        Math.min(cur.getDate(), new Date(cur.getFullYear(), m() + 1, 0).getDate()),
                                      ),
                                    );
                                    commitValue(next, "month", true);
                                  }
                            }
                            hoverStyle={
                              disabled() || !fullscreen() || selected()
                                ? undefined
                                : { backgroundColor: token().controlItemBgHover }
                            }
                            style={mergeStyles(
                              {
                                flex: 1,
                                minHeight: fullscreen() ? 116 : 66,
                                paddingTop: fullscreen() ? 4 : 0,
                                paddingHorizontal: fullscreen() ? 8 : 4,
                                paddingBottom: 0,
                                marginHorizontal: fullscreen() ? 4 : 0,
                                borderTopWidth: fullscreen() ? 2 : 0,
                                borderColor: fullscreen()
                                  ? isCurMonth()
                                    ? token().colorPrimary
                                    : token().colorSplit
                                  : "transparent",
                                borderRadius: 0,
                                backgroundColor: fullscreen() && selected()
                                  ? token().colorPrimaryBg
                                  : "transparent",
                                alignItems: fullscreen() ? "flex-start" : "center",
                                justifyContent: fullscreen() ? "flex-start" : "center",
                                cursor: disabled() ? undefined : "pointer",
                                transitionProperty: "background-color",
                                transitionDuration: motionDuration(token(), fullscreen() ? 300 : 200),
                              },
                              semantic().styles.item,
                            )}
                          >
                            <If
                              when={customFull() !== undefined}
                              else={
                                <>
                                  <View
                                    hoverStyle={
                                      disabled() || fullscreen() || selected()
                                        ? undefined
                                        : { backgroundColor: token().controlItemBgHover }
                                    }
                                    style={
                                      fullscreen()
                                        ? { alignSelf: "flex-end", height: 24, justifyContent: "center" }
                                        : {
                                            minWidth: 60,
                                            height: 24,
                                            paddingHorizontal: 8,
                                            borderRadius: token().borderRadiusSM,
                                            borderWidth: isCurMonth() && !selected() ? 1 : 0,
                                            borderColor: token().colorPrimary,
                                            backgroundColor: selected() ? token().colorPrimary : "transparent",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            transitionProperty: "background-color",
                                            transitionDuration: motionDuration(token(), 200),
                                          }
                                    }
                                  >
                                    {!fullscreen() && props.cellRender
                                      ? renderNode(customInner(), { fontSize: token().fontSizeSM, color: token().colorText })
                                      : originLabel}
                                  </View>
                                  <If when={fullscreen() && customInner() !== undefined && customInner() !== null}>
                                    <View
                                      class={semantic().classes.itemContent}
                                      style={mergeStyles({ width: "100%", marginTop: 4 }, semantic().styles.itemContent)}
                                    >
                                      {renderNode(customInner(), { fontSize: token().fontSizeSM, color: token().colorText })}
                                    </View>
                                  </If>
                                </>
                              }
                            >
                              {renderNode(customFull())}
                            </If>
                          </View>
                        );
                      }}
                    </Each>
                  </View>
                )}
              </Each>
            </View>
          }
        >
          {/* Month grid (weekday header + 6 weeks x 7 days) */}
          <View style={{ flexDirection: "column" }}>
            <View style={{ flexDirection: "row", paddingBottom: 4 }}>
              <If when={props.showWeek}>
                <View style={{ width: 28, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextTertiary }}>#</Text>
                </View>
              </If>
              <Each of={calLocale().shortWeekdays} key={(_, i) => i}>
                {(wd) => (
                  <View
                    style={{
                      flex: 1,
                      height: fullscreen() ? 22 : 18,
                      alignItems: fullscreen() ? "flex-end" : "center",
                      justifyContent: "center",
                      paddingRight: fullscreen() ? 12 : 0,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: token().fontSize,
                        color: token().colorText,
                        fontWeight: "400",
                      }}
                    >
                      {wd()}
                    </Text>
                  </View>
                )}
              </Each>
            </View>

            <Each of={monthRows()} key={(_, rIdx) => rIdx}>
              {(weekRow) => (
                <View style={{ flexDirection: "row" }}>
                  <If when={props.showWeek}>
                    <View
                      style={{
                        width: 28,
                        alignItems: "center",
                        justifyContent: fullscreen() ? "flex-start" : "center",
                        paddingTop: fullscreen() ? 8 : 0,
                        borderTopWidth: fullscreen() ? 1 : 0,
                        borderColor: token().colorSplit,
                      }}
                    >
                      <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextTertiary }}>
                        {String(weekRow()[0]?.week ?? "")}
                      </Text>
                    </View>
                  </If>

                  <Each of={weekRow()} key={(cell) => cell.date.getTime()}>
                    {(cell) => {
                      const selected = () => isSameDay(cell().date, rawValue());
                      const disabled = () => isDateDisabled(cell().date);

                      const dateText = (
                        <Text
                          style={{
                            fontSize: token().fontSize,
                            color: disabled()
                              ? token().colorTextDisabled
                              : selected()
                                ? fullscreen()
                                  ? token().colorPrimary
                                  : token().colorTextLightSolid
                                : cell().inMonth
                                  ? token().colorText
                                  : token().colorTextDisabled,
                            fontWeight: "400",
                          }}
                        >
                          {fullscreen() ? pad2(cell().day) : String(cell().day)}
                        </Text>
                      );

                      const customFull = () => {
                        if (props.fullCellRender) {
                          return props.fullCellRender(cell().date, {
                            originNode: dateText,
                            today,
                            type: "date",
                          });
                        }
                        if (props.dateFullCellRender) return props.dateFullCellRender(cell().date);
                        return undefined;
                      };

                      const customInner = () => {
                        if (props.cellRender) {
                          return props.cellRender(cell().date, {
                            originNode: fullscreen() ? null : dateText,
                            today,
                            type: "date",
                          });
                        }
                        if (props.dateCellRender) return props.dateCellRender(cell().date);
                        return undefined;
                      };

                      return (
                        <View
                          class={semantic().classes.item}
                          disabled={disabled()}
                          focusable={!disabled()}
                          focusVisibleStyle={{
                            outlineWidth: 2,
                            outlineOffset: -1,
                            outlineColor: token().colorPrimaryBorder,
                            outlineStyle: "solid",
                          }}
                          onKeyDown={
                            disabled()
                              ? undefined
                              : (e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    commitValue(cell().date, "date");
                                  }
                                }
                          }
                          onPress={disabled() ? undefined : () => commitValue(cell().date, "date")}
                          hoverStyle={
                            disabled() || !fullscreen() || selected()
                              ? undefined
                              : { backgroundColor: token().controlItemBgHover }
                          }
                          style={mergeStyles(
                            fullscreen()
                              ? {
                                  flex: 1,
                                  minHeight: 116,
                                  paddingTop: 4,
                                  paddingHorizontal: 8,
                                  paddingBottom: 0,
                                  marginHorizontal: 4,
                                  borderTopWidth: 2,
                                  borderColor: cell().isToday
                                    ? token().colorPrimary
                                    : token().colorSplit,
                                  backgroundColor: selected()
                                    ? token().colorPrimaryBg
                                    : disabled()
                                      ? token().colorBgContainerDisabled
                                      : "transparent",
                                  cursor: disabled() ? undefined : "pointer",
                                  transitionProperty: "background-color",
                                  transitionDuration: motionDuration(token(), 300),
                                }
                              : {
                                  flex: 1,
                                  height: 40,
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: disabled() ? undefined : "pointer",
                                },
                            semantic().styles.item,
                          )}
                        >
                          <If
                            when={customFull() !== undefined}
                            else={
                              fullscreen() ? (
                                <>
                                  <View style={{ alignSelf: "flex-end", height: 24, justifyContent: "center" }}>{dateText}</View>
                                  <If when={customInner() !== undefined && customInner() !== null}>
                                    <View
                                      class={semantic().classes.itemContent}
                                      style={mergeStyles({ width: "100%", minHeight: 86 }, semantic().styles.itemContent)}
                                    >
                                      {renderNode(customInner(), { fontSize: token().fontSizeSM, color: token().colorText })}
                                    </View>
                                  </If>
                                </>
                              ) : (
                                <View
                                  hoverStyle={
                                    disabled() || selected()
                                      ? undefined
                                      : { backgroundColor: token().controlItemBgHover }
                                  }
                                  style={{
                                    minWidth: 24,
                                    height: 24,
                                    paddingHorizontal: props.cellRender ? 4 : 0,
                                    borderRadius: token().borderRadiusSM,
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: selected()
                                      ? token().colorPrimary
                                      : disabled()
                                        ? token().colorBgContainerDisabled
                                        : "transparent",
                                    borderWidth: cell().isToday && !selected() ? 1 : 0,
                                    borderColor: token().colorPrimary,
                                    transitionProperty: "background-color",
                                    transitionDuration: motionDuration(token(), 200),
                                  }}
                                >
                                  {props.cellRender
                                    ? renderNode(customInner(), { fontSize: token().fontSizeSM, color: token().colorText })
                                    : dateText}
                                </View>
                              )
                            }
                          >
                            {renderNode(customFull())}
                          </If>
                        </View>
                      );
                    }}
                  </Each>
                </View>
              )}
            </Each>
          </View>
        </If>
      </View>
    </View>
  );
}

export default Calendar;
