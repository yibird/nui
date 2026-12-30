import { Button } from "nsh/base";
import { batch, cleanup, effect, Scroll, Text, View, computed, signal } from "nsh";
import type { JSX, ScrollRef, StyleProp, TextStyle, ViewRef } from "nsh";
import { useMergedState } from "../_hooks";
import { getControlFrameStyle, motionDuration, PopupOverlay, resolveControlFontSize, resolveControlHeight, resolveControlRadius, resolveControlStatus, resolveControlVariant } from "../_internal";
import { formatTime, pad2, parseDate, type DateInput } from "../_utils/date";
import { memoize } from "../_utils/memoize";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { ClockCircle, CloseCircleFilled, renderTintedNode, SwapRight } from "../_icons";
import type { DisabledTimeConfig, TimePickerProps, TimeRangePickerProps } from "./types";

export type { TimePickerSemanticName, DisabledTimeConfig, TimePickerProps, TimeRangePickerProps } from "./types";

const buildStepsMemo = memoize(
  (max: number, step: number): number[] => {
    const s = Math.max(1, step);
    const out: number[] = [];
    for (let i = 0; i < max; i += s) out.push(i);
    return out;
  },
  { maxSize: 32 },
);

function buildSteps(max: number, step = 1): number[] {
  return buildStepsMemo(max, step);
}

const AM_PM_ITEMS: Array<{ label: string; value: number | string }> = [
  { label: "AM", value: "AM" },
  { label: "PM", value: "PM" },
];

function getEffectiveFormat(format?: string, use12Hours?: boolean): string {
  if (format) return format;
  return use12Hours ? "hh:mm:ss A" : "HH:mm:ss";
}

function TimeColumn(props: {
  items: Array<{ label: string; value: number | string; disabled?: boolean }>;
  selected: number | string;
  onSelect: (val: number | string) => void;
  borderedLeft?: boolean;
}): JSX.Element {
  const { token } = useToken();
  let scrollRef: ScrollRef | null = null;
  let didMount = false;
  effect(() => {
    const idx = props.items.findIndex((it) => it.value === props.selected);
    if (idx >= 0 && scrollRef) {
      const animated = didMount && token().motion !== false;
      didMount = true;
      queueMicrotask(() => scrollRef?.scrollTo({ y: idx * 28, animated }));
    }
  });
  return (
    <Scroll
      ref={(el) => { scrollRef = el; }}
      style={{
        width: 56,
        height: 224,
        paddingVertical: 4,
        borderLeftWidth: props.borderedLeft ? 1 : 0,
        borderLeftColor: token().colorSplit,
      }}
    >
      <Each of={props.items} key={(it) => String(it.value)}>
        {(it) => {
          const active = () => props.selected === it().value;
          return (
            <View
              onPress={() => {
                if (!it().disabled) props.onSelect(it().value);
              }}
              hoverStyle={it().disabled || active() ? undefined : { backgroundColor: token().controlItemBgHover }}
              style={{
                height: 28,
                marginHorizontal: 4,
                borderRadius: token().borderRadiusSM,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: active() ? token().controlItemBgActive : "transparent",
                cursor: it().disabled ? "not-allowed" : "pointer",
                transitionProperty: "background-color",
                transitionDuration: motionDuration(token(), 200),
              }}
            >
              <Text
                style={{
                  fontSize: token().fontSize,
                  color: it().disabled ? token().colorTextDisabled : token().colorText,
                  fontWeight: "400",
                }}
              >
                {it().label}
              </Text>
            </View>
          );
        }}
      </Each>
    </Scroll>
  );
}

function TimeColumnsPanel(props: {
  date: Date;
  format: string;
  use12Hours?: boolean;
  hourStep?: number;
  minuteStep?: number;
  secondStep?: number;
  disabledTime?: () => DisabledTimeConfig;
  onChange: (next: Date) => void;
}): JSX.Element {
  const showHour = () => /[Hh]/.test(props.format);
  const showMinute = () => /m/.test(props.format);
  const showSecond = () => /s/.test(props.format);

  const disCfg = computed<DisabledTimeConfig>(() => props.disabledTime?.() ?? {});
  const hour24 = () => props.date.getHours();
  const isPM = () => hour24() >= 12;
  const displayHour = () => (props.use12Hours ? hour24() % 12 : hour24());

  const hourItems = computed(() => {
    const dis = new Set(disCfg().disabledHours?.() ?? []);
    if (props.use12Hours) {
      return buildSteps(12, props.hourStep).map((h) => ({
        label: pad2(h === 0 ? 12 : h),
        value: h,
        disabled: dis.has(isPM() ? h + 12 : h),
      }));
    }
    return buildSteps(24, props.hourStep).map((h) => ({
      label: pad2(h),
      value: h,
      disabled: dis.has(h),
    }));
  });

  const minuteItems = computed(() => {
    const dis = new Set(disCfg().disabledMinutes?.(hour24()) ?? []);
    return buildSteps(60, props.minuteStep).map((m) => ({
      label: pad2(m),
      value: m,
      disabled: dis.has(m),
    }));
  });

  const secondItems = computed(() => {
    const dis = new Set(disCfg().disabledSeconds?.(hour24(), props.date.getMinutes()) ?? []);
    return buildSteps(60, props.secondStep).map((s) => ({
      label: pad2(s),
      value: s,
      disabled: dis.has(s),
    }));
  });

  const update = (fn: (d: Date) => void) => {
    const next = new Date(props.date.getTime());
    fn(next);
    props.onChange(next);
  };

  return (
    <View style={{ flexDirection: "row" }}>
      <If when={showHour()}>
        <TimeColumn
          items={hourItems()}
          selected={displayHour()}
          onSelect={(val) => {
            const h = Number(val);
            update((d) => d.setHours(props.use12Hours ? (isPM() ? h + 12 : h) : h));
          }}
        />
      </If>
      <If when={showMinute()}>
        <TimeColumn
          borderedLeft={showHour()}
          items={minuteItems()}
          selected={props.date.getMinutes()}
          onSelect={(val) => update((d) => d.setMinutes(Number(val)))}
        />
      </If>
      <If when={showSecond()}>
        <TimeColumn
          borderedLeft={showHour() || showMinute()}
          items={secondItems()}
          selected={props.date.getSeconds()}
          onSelect={(val) => update((d) => d.setSeconds(Number(val)))}
        />
      </If>
      <If when={props.use12Hours}>
        <TimeColumn
          borderedLeft
          items={AM_PM_ITEMS}
          selected={isPM() ? "PM" : "AM"}
          onSelect={(val) => {
            const h = hour24() % 12;
            update((d) => d.setHours(val === "PM" ? h + 12 : h));
          }}
        />
      </If>
    </View>
  );
}

function TimePickerComponent(props: TimePickerProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  if (formCtx.registerFeedbackHost) {
    cleanup(formCtx.registerFeedbackHost());
  }

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const fmt = () => getEffectiveFormat(props.format, props.use12Hours);
  const needConfirm = () => props.needConfirm ?? true;
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const startDisabled = () =>
    Array.isArray(props.disabled)
      ? Boolean(props.disabled[0])
      : Boolean(props.disabled ?? config.componentDisabled());
  const endDisabled = () =>
    Array.isArray(props.disabled)
      ? Boolean(props.disabled[1])
      : Boolean(props.disabled ?? config.componentDisabled());
  const mergedDisabled = () => startDisabled() && endDisabled();
  const mergedVariant = () => resolveControlVariant(props.variant, props.bordered, config.variant());
  const mergedStatus = (): ValidateStatus => resolveControlStatus(props.status, formCtx.status());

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
  const draftDate = signal<Date>(new Date());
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
    if (mergedDisabled() && next) return;
    if (next) {
      const cur = selectedDate();
      draftDate.set(cur ? new Date(cur.getTime()) : new Date());
    } else {
      formCtx.onFieldBlur?.();
    }
    setOpenState(next);
  };

  const commit = (d: Date | null, close = true) => {
    setMergedValue(d);
    props.onChange?.(d, d ? formatTime(d, fmt()) : "");
    formCtx.onFieldChange?.(d);
    if (close) setOpen(false);
  };

  const displayStr = () => (selectedDate() ? formatTime(selectedDate()!, fmt()) : "");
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
          minWidth: 136,
          gap: 6,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
          transitionProperty: "colors",
          transitionDuration: 200,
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
        {displayStr() || props.placeholder || locale().TimePicker.placeholder}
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
            {props.suffix ?? props.suffixIcon ?? <ClockCircle size={14} color={token().colorTextQuaternary} />}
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
            commit(null, false);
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
          style={{
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
            overflow: "hidden",
          }}
        >
          <TimeColumnsPanel
            date={needConfirm() ? draftDate() : (selectedDate() ?? draftDate())}
            format={fmt()}
            use12Hours={props.use12Hours}
            hourStep={props.hourStep}
            minuteStep={props.minuteStep}
            secondStep={props.secondStep}
            disabledTime={props.disabledTime}
            onChange={(next) => {
              draftDate.set(next);
              if (!needConfirm()) commit(next, false);
            }}
          />

          <If when={props.renderExtraFooter}>
            <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderTopWidth: 1, borderTopColor: token().colorSplit }}>
              {renderNode(props.renderExtraFooter?.(), { fontSize: token().fontSizeSM, color: token().colorText })}
            </View>
          </If>

          <If when={(props.showNow ?? true) || needConfirm()}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: (props.showNow ?? true) && needConfirm() ? "space-between" : needConfirm() ? "flex-end" : "flex-start",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderTopWidth: 1,
                borderTopColor: token().colorSplit,
              }}
            >
              <If when={props.showNow ?? true}>
                {(() => {
                  const isNowDisabled = () => {
                    const cfg = props.disabledTime?.();
                    if (!cfg) return false;
                    const now = new Date();
                    const h = now.getHours();
                    const m = now.getMinutes();
                    const s = now.getSeconds();
                    if (cfg.disabledHours?.().includes(h)) return true;
                    if (cfg.disabledMinutes?.(h).includes(m)) return true;
                    if (cfg.disabledSeconds?.(h, m).includes(s)) return true;
                    return false;
                  };
                  return (
                    <Button
                      disabled={isNowDisabled()}
                      onPress={() => {
                        if (isNowDisabled()) return;
                        const now = new Date();
                        draftDate.set(now);
                        commit(now, true);
                      }}
                      style={{ cursor: isNowDisabled() ? "not-allowed" : "pointer" }}
                    >
                      <Text style={{ fontSize: token().fontSizeSM, color: isNowDisabled() ? token().colorTextDisabled : token().colorPrimary }}>
                        {locale().TimePicker.now}
                      </Text>
                    </Button>
                  );
                })()}
              </If>
              <If when={needConfirm()}>
                {(() => {
                  const isOkDisabled = () => {
                    if (!props.disabledTime) return false;
                    const d = draftDate();
                    const dt = props.disabledTime();
                    if (dt?.disabledHours?.().includes(d.getHours())) return true;
                    if (dt?.disabledMinutes?.(d.getHours()).includes(d.getMinutes())) return true;
                    if (dt?.disabledSeconds?.(d.getHours(), d.getMinutes()).includes(d.getSeconds())) return true;
                    return false;
                  };
                  return (
                    <Button
                      disabled={isOkDisabled()}
                      onPress={() => {
                        if (isOkDisabled()) return;
                        const val = draftDate();
                        props.onOk?.(val);
                        commit(val, true);
                      }}
                      style={{
                        backgroundColor: token().colorPrimary,
                        borderRadius: token().borderRadiusSM,
                        paddingHorizontal: 10,
                        height: 24,
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: isOkDisabled() ? 0.45 : 1,
                        cursor: isOkDisabled() ? "not-allowed" : "pointer",
                      }}
                    >
                      <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>
                        {locale().TimePicker.ok}
                      </Text>
                    </Button>
                  );
                })()}
              </If>
            </View>
          </If>
        </View>
      </PopupOverlay>
    </View>
  );
}

export function TimeRangePicker(props: TimeRangePickerProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  if (formCtx.registerFeedbackHost) {
    cleanup(formCtx.registerFeedbackHost());
  }

  const fmt = () => getEffectiveFormat(props.format, props.use12Hours);
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const startDisabled = () =>
    Array.isArray(props.disabled)
      ? Boolean(props.disabled[0])
      : Boolean(props.disabled ?? config.componentDisabled());
  const endDisabled = () =>
    Array.isArray(props.disabled)
      ? Boolean(props.disabled[1])
      : Boolean(props.disabled ?? config.componentDisabled());
  const mergedDisabled = () => startDisabled() && endDisabled();
  const mergedVariant = () => resolveControlVariant(props.variant, props.bordered, config.variant());
  const mergedStatus = (): ValidateStatus => resolveControlStatus(props.status, formCtx.status());

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<[DateInput, DateInput] | null>(null, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined ? null : (fv as [DateInput, DateInput] | null);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue,
  });

  const parsedRange = computed<[Date | null, Date | null]>(() => {
    const v = mergedValue();
    return v ? [parseDate(v[0]), parseDate(v[1])] : [null, null];
  });

  const draftStart = signal<Date>(new Date());
  const draftEnd = signal<Date>(new Date());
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
    if (mergedDisabled() && next) return;
    if (next) {
      const [s, e] = parsedRange();
      batch(() => {
        draftStart.set(s ? new Date(s.getTime()) : new Date());
        draftEnd.set(e ? new Date(e.getTime()) : new Date());
        setOpenState(next);
      });
      return;
    }
    formCtx.onFieldBlur?.();
    setOpenState(next);
  };

  const commit = (s: Date, e: Date, close = true) => {
    const toSec = (d: Date) => d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    const canSwap = props.order !== false && !startDisabled() && !endDisabled();
    const [a, b] = canSwap && toSec(s) > toSec(e) ? [e, s] : [s, e];
    setMergedValue([a, b]);
    props.onChange?.([a, b], [formatTime(a, fmt()), formatTime(b, fmt())]);
    formCtx.onFieldChange?.([a, b]);
    if (close) setOpen(false);
  };

  const startStr = () => (parsedRange()[0] ? formatTime(parsedRange()[0]!, fmt()) : "");
  const endStr = () => (parsedRange()[1] ? formatTime(parsedRange()[1]!, fmt()) : "");
  const ph = (): [string, string] => props.placeholder ?? locale().TimePicker.rangePlaceholder;
  const canClear = () => Boolean((props.allowClear ?? true) && !mergedDisabled() && (parsedRange()[0] || parsedRange()[1]));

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
          minWidth: 262,
          gap: 6,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
          transitionProperty: "colors",
          transitionDuration: 200,
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), open() || focused(), hovered(), mergedDisabled(), controlRadius()),
        props.style,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View style={{ flexShrink: 0 }}>
          {renderTintedNode(props.prefix, () => token().colorTextSecondary, { fontSize: fontSize(), color: token().colorTextSecondary })}
        </View>
      </If>
      <Text style={{ flex: 1, fontSize: fontSize(), numberOfLines: 1, color: startStr() ? (startDisabled() ? token().colorTextDisabled : token().colorText) : token().colorTextPlaceholder }}>
        {startStr() || ph()[0]}
      </Text>
      <View style={{ flexShrink: 0 }}>
        {props.separator !== undefined
          ? renderNode(props.separator, { color: token().colorTextQuaternary })
          : <SwapRight size={14} color={token().colorTextQuaternary} />}
      </View>
      <Text style={{ flex: 1, fontSize: fontSize(), numberOfLines: 1, color: endStr() ? (endDisabled() ? token().colorTextDisabled : token().colorText) : token().colorTextPlaceholder }}>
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
            {props.suffix ?? props.suffixIcon ?? <ClockCircle size={14} color={token().colorTextQuaternary} />}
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
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
            overflow: "hidden",
          }}
        >
          <View style={{ flexDirection: "row" }}>
            <View style={{ opacity: startDisabled() ? 0.5 : 1, pointerEvents: startDisabled() ? "none" : "auto" }}>
              <View style={{ paddingVertical: 6, alignItems: "center", borderBottomWidth: 1, borderBottomColor: token().colorSplit }}>
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                  {formatTime(draftStart(), fmt())}
                </Text>
              </View>
              <TimeColumnsPanel
                date={draftStart()}
                format={fmt()}
                use12Hours={props.use12Hours}
                hourStep={props.hourStep}
                minuteStep={props.minuteStep}
                secondStep={props.secondStep}
                disabledTime={props.disabledTime ? () => props.disabledTime!(draftStart(), "start") : undefined}
                onChange={(d) => {
                  if (startDisabled()) return;
                  draftStart.set(d);
                  if (props.needConfirm === false) commit(d, draftEnd(), false);
                }}
              />
            </View>
            <View style={{ width: 1, backgroundColor: token().colorSplit }} />
            <View style={{ opacity: endDisabled() ? 0.5 : 1, pointerEvents: endDisabled() ? "none" : "auto" }}>
              <View style={{ paddingVertical: 6, alignItems: "center", borderBottomWidth: 1, borderBottomColor: token().colorSplit }}>
                <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
                  {formatTime(draftEnd(), fmt())}
                </Text>
              </View>
              <TimeColumnsPanel
                date={draftEnd()}
                format={fmt()}
                use12Hours={props.use12Hours}
                hourStep={props.hourStep}
                minuteStep={props.minuteStep}
                secondStep={props.secondStep}
                disabledTime={props.disabledTime ? () => props.disabledTime!(draftEnd(), "end") : undefined}
                onChange={(d) => {
                  if (endDisabled()) return;
                  draftEnd.set(d);
                  if (props.needConfirm === false) commit(draftStart(), d, false);
                }}
              />
            </View>
          </View>

          <If when={props.renderExtraFooter}>
            <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderTopWidth: 1, borderTopColor: token().colorSplit }}>
              {renderNode(props.renderExtraFooter?.(), { fontSize: token().fontSizeSM, color: token().colorText })}
            </View>
          </If>

          <If when={props.needConfirm ?? true}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderTopWidth: 1,
                borderTopColor: token().colorSplit,
              }}
            >
              {(() => {
                const isSideDisabled = (d: Date, side: "start" | "end") => {
                  const cfg = props.disabledTime?.(d, side);
                  if (!cfg) return false;
                  const h = d.getHours();
                  const m = d.getMinutes();
                  const s = d.getSeconds();
                  if (cfg.disabledHours?.().includes(h)) return true;
                  if (cfg.disabledMinutes?.(h).includes(m)) return true;
                  if (cfg.disabledSeconds?.(h, m).includes(s)) return true;
                  return false;
                };
                const isOkDisabled = () =>
                  isSideDisabled(draftStart(), "start") || isSideDisabled(draftEnd(), "end");
                return (
                  <Button
                    disabled={isOkDisabled()}
                    onPress={() => {
                      if (isOkDisabled()) return;
                      props.onOk?.([draftStart(), draftEnd()]);
                      commit(draftStart(), draftEnd(), true);
                    }}
                    style={{
                      backgroundColor: token().colorPrimary,
                      borderRadius: token().borderRadiusSM,
                      paddingHorizontal: 12,
                      height: 24,
                      alignItems: "center",
                      justifyContent: "center",
                      opacity: isOkDisabled() ? 0.45 : 1,
                      cursor: isOkDisabled() ? "not-allowed" : "pointer",
                    }}
                  >
                    <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>
                      {locale().TimePicker.ok}
                    </Text>
                  </Button>
                );
              })()}
            </View>
          </If>
        </View>
      </PopupOverlay>
    </View>
  );
}

export const TimePicker = Object.assign(TimePickerComponent, {
  RangePicker: TimeRangePicker,
});

export default TimePicker;
