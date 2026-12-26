import { Scroll, signal, Text, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import {
  buildCalendarMonth,
  isSameDay,
  isSameMonth,
  pad2,
  parseDate,
  type CalendarCellData,
  type DateInput,
} from "../_utils/date";
import { useMergedState } from "../_hooks";
import { PopupOverlay } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import type { Locale } from "../../locale";
import { useLocale } from "../config-provider";
import { Icon } from "../icon";
import { useToken } from "../../theme";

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

  const semantic = () => resolveSemantic(props, props.classes, props.styles);
  const fullscreen = () => props.fullscreen !== false;
  const calLocale = () => ({ ...globalLocale().Calendar, ...(props.locale ?? {}) });

  const minDate = () => (props.validRange?.[0] ? parseDate(props.validRange[0]) : null);
  const maxDate = () => (props.validRange?.[1] ? parseDate(props.validRange[1]) : null);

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

  const yearOptions = (): number[] => {
    const cur = rawValue().getFullYear();
    const start = minDate() ? minDate()!.getFullYear() : cur - 10;
    const end = maxDate() ? maxDate()!.getFullYear() : cur + 10;
    const out: number[] = [];
    for (let y = start; y <= end; y += 1) out.push(y);
    return out;
  };

  const monthRows = (): CalendarCellData[][] => {
    const d = rawValue();
    const flat = buildCalendarMonth(d.getFullYear(), d.getMonth(), 0);
    const rows: CalendarCellData[][] = [];
    for (let r = 0; r < 6; r += 1) {
      rows.push(flat.slice(r * 7, r * 7 + 7));
    }
    return rows;
  };

  const yearRows = (): number[][] => [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [9, 10, 11],
  ];

  const renderSelectButton = (
    label: string,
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
        height: fullscreen() ? 32 : 24,
        paddingHorizontal: fullscreen() ? 11 : 7,
        borderRadius: fullscreen() ? token().borderRadius : token().borderRadiusSM,
        borderWidth: 1,
        borderColor: openSig() ? token().colorPrimary : token().colorBorder,
        backgroundColor: token().colorBgContainer,
        cursor: "pointer",
      }}
    >
      <Text style={{ fontSize: fullscreen() ? token().fontSize : token().fontSizeSM, color: token().colorText }}>
        {label}
      </Text>
      <Icon name="down" size={11} color={token().colorTextTertiary} />
    </View>
  );

  const renderDefaultHeader = () => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8,
        paddingVertical: fullscreen() ? 12 : 8,
        paddingHorizontal: fullscreen() ? 0 : 8,
        flexWrap: "wrap",
      }}
    >
      <View>
        {renderSelectButton(
          `${rawValue().getFullYear()}`,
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
                        const next = new Date(y(), cur.getMonth(), Math.min(cur.getDate(), new Date(y(), cur.getMonth() + 1, 0).getDate()));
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
            calLocale().shortMonths[rawValue().getMonth()] ?? `${rawValue().getMonth() + 1}`,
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
                                const next = new Date(
                                  cur.getFullYear(),
                                  m(),
                                  Math.min(cur.getDate(), new Date(cur.getFullYear(), m() + 1, 0).getDate()),
                                );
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
          borderWidth: 1,
          borderColor: token().colorBorder,
          overflow: "hidden",
        }}
      >
        {(["month", "year"] as CalendarMode[]).map((m, idx) => {
          const active = () => mode() === m;
          return (
            <View
              role="button"
              onPress={() => changeMode(m)}
              style={{
                height: fullscreen() ? 30 : 22,
                paddingHorizontal: fullscreen() ? 12 : 8,
                alignItems: "center",
                justifyContent: "center",
                borderLeftWidth: idx === 1 ? 1 : 0,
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
        {props.headerRender
          ? renderNode(
              props.headerRender({
                value: rawValue(),
                type: mode(),
                onChange: (next) => commitValue(next, "customize", true),
                onTypeChange: changeMode,
              }),
            )
          : renderDefaultHeader()}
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
                              fontSize: fullscreen() ? token().fontSize : token().fontSizeSM,
                              color: disabled()
                                ? token().colorTextDisabled
                                : selected()
                                  ? fullscreen()
                                    ? token().colorPrimary
                                    : token().colorTextLightSolid
                                  : token().colorText,
                              fontWeight: selected() || isCurMonth() ? "600" : "400",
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
                              originNode: originLabel,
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
                            onPress={
                              disabled()
                                ? undefined
                                : () => {
                                    const cur = rawValue();
                                    const next = new Date(
                                      cur.getFullYear(),
                                      m(),
                                      Math.min(cur.getDate(), new Date(cur.getFullYear(), m() + 1, 0).getDate()),
                                    );
                                    commitValue(next, "month", true);
                                  }
                            }
                            hoverStyle={disabled() ? undefined : { backgroundColor: token().controlItemBgHover }}
                            style={mergeStyles(
                              {
                                flex: 1,
                                minHeight: fullscreen() ? 104 : 42,
                                padding: fullscreen() ? 8 : 4,
                                margin: fullscreen() ? 4 : 2,
                                borderTopWidth: fullscreen() ? 2 : 0,
                                borderColor: fullscreen()
                                  ? selected()
                                    ? token().colorPrimary
                                    : isCurMonth()
                                      ? token().colorPrimaryBorder
                                      : token().colorSplit
                                  : "transparent",
                                borderRadius: fullscreen() ? 0 : token().borderRadiusSM,
                                backgroundColor: selected()
                                  ? fullscreen()
                                    ? token().colorPrimaryBg
                                    : token().colorPrimary
                                  : "transparent",
                                alignItems: fullscreen() ? "flex-start" : "center",
                                justifyContent: fullscreen() ? "flex-start" : "center",
                                cursor: disabled() ? undefined : "pointer",
                              },
                              semantic().styles.item,
                            )}
                          >
                            <If
                              when={customFull() !== undefined}
                              else={
                                <>
                                  <View style={{ alignSelf: fullscreen() ? "flex-end" : "center" }}>
                                    {originLabel}
                                  </View>
                                  <If when={fullscreen() && customInner() !== undefined}>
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
            <View style={{ flexDirection: "row", paddingBottom: 6 }}>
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
                      alignItems: fullscreen() ? "flex-end" : "center",
                      paddingRight: fullscreen() ? 8 : 0,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: fullscreen() ? token().fontSize : token().fontSizeSM,
                        color: token().colorTextSecondary,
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
                            fontSize: fullscreen() ? token().fontSize : token().fontSizeSM,
                            color: disabled()
                              ? token().colorTextDisabled
                              : selected()
                                ? fullscreen()
                                  ? token().colorPrimary
                                  : token().colorTextLightSolid
                                : cell().inMonth
                                  ? token().colorText
                                  : token().colorTextQuaternary,
                            fontWeight: cell().isToday || selected() ? "600" : "400",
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
                            originNode: dateText,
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
                          onPress={disabled() ? undefined : () => commitValue(cell().date, "date")}
                          hoverStyle={
                            disabled()
                              ? undefined
                              : { backgroundColor: fullscreen() ? token().controlItemBgHover : undefined }
                          }
                          style={mergeStyles(
                            fullscreen()
                              ? {
                                  flex: 1,
                                  minHeight: 86,
                                  padding: 6,
                                  marginHorizontal: 2,
                                  borderTopWidth: 2,
                                  borderColor: selected()
                                    ? token().colorPrimary
                                    : cell().isToday
                                      ? token().colorPrimaryBorder
                                      : token().colorSplit,
                                  backgroundColor: selected()
                                    ? token().colorPrimaryBg
                                    : disabled()
                                      ? token().colorBgContainerDisabled
                                      : "transparent",
                                  cursor: disabled() ? undefined : "pointer",
                                }
                              : {
                                  flex: 1,
                                  height: 32,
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
                                  <View style={{ alignSelf: "flex-end" }}>{dateText}</View>
                                  <If when={customInner() !== undefined}>
                                    <View
                                      class={semantic().classes.itemContent}
                                      style={mergeStyles({ width: "100%", marginTop: 4 }, semantic().styles.itemContent)}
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
                                    width: 24,
                                    height: 24,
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
                                  }}
                                >
                                  {dateText}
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
