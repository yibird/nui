import { Button } from "nsh/base";
import { Scroll, Text, View, computed, signal } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { PopupOverlay, type AntdPlacement } from "../_internal";
import { formatTime, pad2, parseDate, type DateInput } from "../_utils/date";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type SizeType, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { Icon } from "../icon";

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
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean;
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
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onChange?: (times: [Date, Date] | null, timeStrings: [string, string]) => void;
  onOpenChange?: (open: boolean) => void;
  onOk?: (times: [Date, Date]) => void;
  onClear?: () => void;
}

function buildSteps(max: number, step = 1): number[] {
  const s = Math.max(1, step);
  const out: number[] = [];
  for (let i = 0; i < max; i += s) out.push(i);
  return out;
}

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
  return (
    <Scroll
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
                opacity: it().disabled ? 0.35 : 1,
                cursor: it().disabled ? "not-allowed" : "pointer",
              }}
            >
              <Text
                style={{
                  fontSize: token().fontSize,
                  color: active() ? token().colorPrimaryText : token().colorText,
                  fontWeight: active() ? "600" : "400",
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

  const disCfg = () => props.disabledTime?.() ?? {};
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
          items={[
            { label: "AM", value: "AM" },
            { label: "PM", value: "PM" },
          ]}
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

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const fmt = () => getEffectiveFormat(props.format, props.use12Hours);
  const needConfirm = () => props.needConfirm ?? true;
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = (): VariantType => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "borderless";
    return config.variant() ?? "outlined";
  };
  const mergedStatus = (): ValidateStatus => (props.status ? props.status : formCtx.status());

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

  const controlHeight = () => {
    const s = mergedSize();
    if (s === "small") return token().controlHeightSM;
    if (s === "large") return token().controlHeightLG;
    return token().controlHeight;
  };
  const fontSize = () => (mergedSize() === "large" ? token().fontSizeLG : token().fontSize);

  const borderColor = () => {
    const st = mergedStatus();
    if (mergedVariant() === "borderless") return "transparent";
    if (st === "error") return token().colorError;
    if (st === "warning") return token().colorWarning;
    if (open()) return token().colorPrimary;
    if (hovered() && !mergedDisabled()) return token().colorPrimaryHover;
    if (mergedVariant() === "filled") return "transparent";
    return token().colorBorder;
  };

  const bgColor = () => {
    if (mergedDisabled()) return token().colorBgContainerDisabled;
    if (mergedVariant() === "filled") return hovered() ? token().colorFillSecondary : token().colorFillTertiary;
    if (mergedVariant() === "borderless" || mergedVariant() === "underlined") return "transparent";
    return token().colorBgContainer;
  };

  return (
    <View
      ref={(r) => {
        triggerRef = r;
      }}
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => setOpen(!open())}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          height: controlHeight(),
          paddingHorizontal: mergedSize() === "small" ? 8 : 11,
          borderRadius: mergedVariant() === "underlined" ? 0 : token().borderRadius,
          backgroundColor: bgColor(),
          borderWidth: mergedVariant() === "underlined" ? 0 : 1,
          borderBottomWidth: mergedVariant() === "borderless" ? 0 : 1,
          borderStyle: "solid",
          borderColor: borderColor(),
          minWidth: 140,
          gap: 6,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
        },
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
        {displayStr() || props.placeholder || locale().TimePicker.placeholder}
      </Text>

      <If
        when={canClear() && hovered()}
        else={
          <View class={semantic().classes.suffix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.suffix)}>
            {props.suffix ?? props.suffixIcon ?? <Icon name="clock-circle" size={14} color={token().colorTextQuaternary} />}
          </View>
        }
      >
        <View
          onPress={() => {
            commit(null, false);
            props.onClear?.();
          }}
          style={{ flexShrink: 0, cursor: "pointer" }}
        >
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <Icon name="close-circle-filled" size={14} color={token().colorTextQuaternary} />
          )}
        </View>
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <View
          style={{
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: token().colorBorderSecondary,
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
                justifyContent: "space-between",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderTopWidth: 1,
                borderTopColor: token().colorSplit,
              }}
            >
              <If when={props.showNow ?? true}>
                <Button
                  onPress={() => {
                    const now = new Date();
                    draftDate.set(now);
                    commit(now, true);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <Text style={{ fontSize: token().fontSizeSM, color: token().colorPrimary }}>
                    {locale().TimePicker.now}
                  </Text>
                </Button>
              </If>
              <If when={needConfirm()}>
                <Button
                  onPress={() => {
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
                    cursor: "pointer",
                  }}
                >
                  <Text style={{ fontSize: token().fontSizeSM, color: "#ffffff" }}>
                    {locale().TimePicker.ok}
                  </Text>
                </Button>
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

  const fmt = () => getEffectiveFormat(props.format, props.use12Hours);
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = (): VariantType => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "borderless";
    return config.variant() ?? "outlined";
  };
  const mergedStatus = (): ValidateStatus => (props.status ? props.status : formCtx.status());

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
      draftStart.set(s ? new Date(s.getTime()) : new Date());
      draftEnd.set(e ? new Date(e.getTime()) : new Date());
    } else {
      formCtx.onFieldBlur?.();
    }
    setOpenState(next);
  };

  const commit = (s: Date, e: Date, close = true) => {
    setMergedValue([s, e]);
    props.onChange?.([s, e], [formatTime(s, fmt()), formatTime(e, fmt())]);
    formCtx.onFieldChange?.([s, e]);
    if (close) setOpen(false);
  };

  const startStr = () => (parsedRange()[0] ? formatTime(parsedRange()[0]!, fmt()) : "");
  const endStr = () => (parsedRange()[1] ? formatTime(parsedRange()[1]!, fmt()) : "");
  const ph = (): [string, string] => props.placeholder ?? locale().TimePicker.rangePlaceholder;
  const canClear = () => Boolean((props.allowClear ?? true) && !mergedDisabled() && (parsedRange()[0] || parsedRange()[1]));

  const controlHeight = () => {
    const s = mergedSize();
    if (s === "small") return token().controlHeightSM;
    if (s === "large") return token().controlHeightLG;
    return token().controlHeight;
  };
  const fontSize = () => (mergedSize() === "large" ? token().fontSizeLG : token().fontSize);

  const borderColor = () => {
    const st = mergedStatus();
    if (mergedVariant() === "borderless") return "transparent";
    if (st === "error") return token().colorError;
    if (st === "warning") return token().colorWarning;
    if (open()) return token().colorPrimary;
    if (hovered() && !mergedDisabled()) return token().colorPrimaryHover;
    if (mergedVariant() === "filled") return "transparent";
    return token().colorBorder;
  };

  const bgColor = () => {
    if (mergedDisabled()) return token().colorBgContainerDisabled;
    if (mergedVariant() === "filled") return hovered() ? token().colorFillSecondary : token().colorFillTertiary;
    if (mergedVariant() === "borderless" || mergedVariant() === "underlined") return "transparent";
    return token().colorBgContainer;
  };

  return (
    <View
      ref={(r) => {
        triggerRef = r;
      }}
      class={cx(props.rootClass, props.class)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => setOpen(!open())}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          height: controlHeight(),
          paddingHorizontal: mergedSize() === "small" ? 8 : 11,
          borderRadius: mergedVariant() === "underlined" ? 0 : token().borderRadius,
          backgroundColor: bgColor(),
          borderWidth: mergedVariant() === "underlined" ? 0 : 1,
          borderBottomWidth: mergedVariant() === "borderless" ? 0 : 1,
          borderStyle: "solid",
          borderColor: borderColor(),
          minWidth: 220,
          gap: 6,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
        },
        props.style,
      )}
    >
      <Text style={{ flex: 1, fontSize: fontSize(), numberOfLines: 1, color: startStr() ? token().colorText : token().colorTextPlaceholder }}>
        {startStr() || ph()[0]}
      </Text>
      <View style={{ flexShrink: 0 }}>
        {props.separator !== undefined
          ? renderNode(props.separator, { color: token().colorTextQuaternary })
          : <Icon name="swap-right" size={14} color={token().colorTextQuaternary} />}
      </View>
      <Text style={{ flex: 1, fontSize: fontSize(), numberOfLines: 1, color: endStr() ? token().colorText : token().colorTextPlaceholder }}>
        {endStr() || ph()[1]}
      </Text>
      <If
        when={canClear() && hovered()}
        else={<Icon name="clock-circle" size={14} color={token().colorTextQuaternary} />}
      >
        <View
          onPress={() => {
            setMergedValue(null);
            props.onChange?.(null, ["", ""]);
            formCtx.onFieldChange?.(null);
            props.onClear?.();
          }}
          style={{ flexShrink: 0, cursor: "pointer" }}
        >
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <Icon name="close-circle-filled" size={14} color={token().colorTextQuaternary} />
          )}
        </View>
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <View
          style={{
            backgroundColor: token().colorBgElevated,
            borderRadius: token().borderRadiusLG,
            boxShadow: token().boxShadowSecondary,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: token().colorBorderSecondary,
            overflow: "hidden",
          }}
        >
          <View style={{ flexDirection: "row" }}>
            <View>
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
                onChange={(d) => {
                  draftStart.set(d);
                  if (props.needConfirm === false) commit(d, draftEnd(), false);
                }}
              />
            </View>
            <View style={{ width: 1, backgroundColor: token().colorSplit }} />
            <View>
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
                onChange={(d) => {
                  draftEnd.set(d);
                  if (props.needConfirm === false) commit(draftStart(), d, false);
                }}
              />
            </View>
          </View>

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
              <Button
                onPress={() => {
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
                  cursor: "pointer",
                }}
              >
                <Text style={{ fontSize: token().fontSizeSM, color: "#ffffff" }}>
                  {locale().TimePicker.ok}
                </Text>
              </Button>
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
