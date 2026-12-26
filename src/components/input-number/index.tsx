import { cleanup, computed, signal, Text, View } from "nsh";
import type { InputRef, InputStyle, JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { alphaColor, cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, type SizeType, type VariantType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Icon } from "../icon";
import { SpaceCompactContext, type SpaceCompactPosition } from "../space/context";
import { useToken } from "../../theme";

export type ValueType = number | string;
export type InputNumberStatus = "" | "warning" | "error";

export interface InputNumberStepContext {
  offset: ValueType;
  type: "up" | "down";
  emitter: "handler" | "keyboard" | "wheel";
}

export type InputNumberSemanticName = "root" | "prefix" | "suffix" | "clear" | "input" | "actions" | "action";

export interface InputNumberProps {
  value?: ValueType | null;
  defaultValue?: ValueType | null;
  min?: ValueType;
  max?: ValueType;
  step?: ValueType;
  precision?: number;
  decimalSeparator?: string;
  formatter?: (value: ValueType | undefined, info: { userTyping: boolean; input: string }) => string;
  parser?: (displayValue: string | undefined) => ValueType;
  controls?: boolean | { upIcon?: JSX.Element; downIcon?: JSX.Element };
  keyboard?: boolean;
  stringMode?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  size?: SizeType;
  variant?: VariantType;
  bordered?: boolean;
  status?: InputNumberStatus;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  addonBefore?: JSX.Element;
  addonAfter?: JSX.Element;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  changeOnWheel?: boolean;
  changeOnBlur?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<InputNumberProps, InputNumberSemanticName>;
  styles?: SemanticStylesType<InputNumberProps, InputNumberSemanticName, ViewStyle & TextStyle & InputStyle>;
  ref?: InputRef | ((node: InputRef) => void);
  onChange?: (value: ValueType | null) => void;
  onInput?: (text: string) => void;
  onStep?: (value: ValueType, info: InputNumberStepContext) => void;
  onPressEnter?: (e: { value: string; text: string }) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onClear?: () => void;
}

function getDecimalPlaces(v: ValueType): number {
  const s = String(v);
  if (s.includes("e-") || s.includes("E-")) {
    const [base, exp] = s.split(/[eE]-/);
    const frac = base?.split(".")[1]?.length ?? 0;
    return frac + Number(exp ?? 0);
  }
  const idx = s.indexOf(".");
  return idx === -1 ? 0 : s.length - idx - 1;
}

function toNum(v: ValueType | null | undefined): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : null;
}

function clampVal(n: number, min: ValueType | undefined, max: ValueType | undefined): number {
  let out = n;
  const minN = toNum(min);
  const maxN = toNum(max);
  if (minN !== null && out < minN) out = minN;
  if (maxN !== null && out > maxN) out = maxN;
  return out;
}

function formatWithPrecision(n: number, precision: number | undefined, decimalSep = "."): string {
  const s = precision !== undefined ? n.toFixed(precision) : String(n);
  return decimalSep !== "." ? s.replace(".", decimalSep) : s;
}

function safeAdd(a: number, b: number, precision?: number): number {
  const dp = Math.max(getDecimalPlaces(a), getDecimalPlaces(b), precision ?? 0);
  const factor = 10 ** Math.min(dp, 12);
  const res = Math.round(a * factor + b * factor) / factor;
  return precision !== undefined ? Number(res.toFixed(precision)) : res;
}

export function InputNumber(props: InputNumberProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const compact = SpaceCompactContext();
  const compactId = genUid("input-number");
  if (compact?.register) {
    const unregister = compact.register(compactId);
    cleanup(unregister);
  }
  const compactPos = computed<SpaceCompactPosition | null>(() => {
    if (!compact) return null;
    if (compact.getPosition) return compact.getPosition(compactId);
    return {
      index: compact.isFirstItem() ? 0 : 1,
      total: compact.isFirstItem() && compact.isLastItem() ? 1 : 2,
      isFirst: compact.isFirstItem(),
      isLast: compact.isLastItem(),
    };
  });
  const focused = signal(false);
  const hovered = signal(false);
  const typingText = signal<string | null>(null);
  let inputRef: InputRef | null = null;

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<ValueType | null>(null, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined ? null : (fv as ValueType | null);
      }
      return undefined;
    },
    defaultValue: () => (props.defaultValue !== undefined ? props.defaultValue : null),
  });

  const effectiveSize = () => normalizeSize(props.size ?? compact?.compactSize() ?? cfg.componentSize());
  const effectiveVariant = (): VariantType => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "borderless";
    return cfg.variant() ?? "outlined";
  };
  const effectiveStatus = (): InputNumberStatus => {
    if (props.status === "error" || props.status === "warning") return props.status;
    const fs = formCtx.status();
    return fs === "error" || fs === "warning" ? fs : "";
  };
  const effectiveDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const effectiveReadonly = () => Boolean(props.readonly ?? props.readOnly);
  const showControls = () => props.controls !== false && !effectiveDisabled() && !effectiveReadonly();
  const sem = () => resolveSemantic(props, props.classes, props.styles);
  const hasAddon = () => props.addonBefore !== undefined || props.addonAfter !== undefined;

  const metrics = () => {
    const t = token();
    const s = effectiveSize();
    if (s === "small") {
      return { height: t.controlHeightSM, paddingH: 7, fontSize: t.fontSize, radius: t.borderRadiusSM };
    }
    if (s === "large") {
      return { height: t.controlHeightLG, paddingH: 11, fontSize: t.fontSizeLG, radius: t.borderRadiusLG };
    }
    return { height: t.controlHeight, paddingH: 11, fontSize: t.fontSize, radius: t.borderRadius };
  };

  const displayText = (): string => {
    const rawTyping = typingText();
    if (rawTyping !== null) {
      if (props.formatter) {
        return props.formatter(rawTyping, { userTyping: true, input: rawTyping });
      }
      return rawTyping;
    }
    const cur = val();
    if (cur === null || cur === undefined || cur === "") return "";
    if (props.formatter) {
      return props.formatter(cur, { userTyping: false, input: String(cur) });
    }
    const n = toNum(cur);
    if (n === null) return String(cur);
    if (props.stringMode) {
      return props.decimalSeparator && props.decimalSeparator !== "."
        ? String(cur).replace(".", props.decimalSeparator)
        : String(cur);
    }
    return formatWithPrecision(n, props.precision, props.decimalSeparator);
  };

  const parseRaw = (text: string): ValueType | null => {
    const cleaned = props.parser ? String(props.parser(text)) : text;
    const normalized = props.decimalSeparator && props.decimalSeparator !== "."
      ? cleaned.replace(props.decimalSeparator, ".")
      : cleaned;
    const trimmed = normalized.trim();
    if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === "-.") {
      return null;
    }
    const n = Number(trimmed);
    if (!Number.isFinite(n)) return null;
    return props.stringMode ? trimmed : n;
  };

  const commit = (next: ValueType | null, forceEmit = false) => {
    const prev = val();
    setVal(next);
    if (forceEmit || next !== prev) {
      props.onChange?.(next);
      formCtx.onFieldChange?.(next);
    }
  };

  const handleStep = (type: "up" | "down", emitter: InputNumberStepContext["emitter"]) => {
    if (effectiveDisabled() || effectiveReadonly()) return;
    const stepNum = toNum(props.step ?? 1) ?? 1;
    const curNum = toNum(typingText() !== null ? parseRaw(typingText()!) : val());
    const delta = type === "up" ? stepNum : -stepNum;
    const base = curNum ?? 0;
    const rawNext = safeAdd(base, delta, props.precision);
    const clamped = clampVal(rawNext, props.min, props.max);
    const out: ValueType = props.stringMode ? formatWithPrecision(clamped, props.precision) : clamped;
    typingText.set(null);
    commit(out, true);
    props.onStep?.(out, { offset: props.step ?? 1, type, emitter });
  };

  const isAtMax = () => {
    const maxN = toNum(props.max);
    const curN = toNum(val());
    return maxN !== null && curN !== null && curN >= maxN;
  };
  const isAtMin = () => {
    const minN = toNum(props.min);
    const curN = toNum(val());
    return minN !== null && curN !== null && curN <= minN;
  };

  const boxStyle = (): ViewStyle => {
    const t = token();
    const m = metrics();
    const v = effectiveVariant();
    const st = effectiveStatus();
    const disabled = effectiveDisabled();
    const statusBorder = st === "error" ? t.colorError : st === "warning" ? t.colorWarning : undefined;
    const statusOutline = st === "error" ? t.colorErrorOutline : st === "warning" ? t.colorWarningOutline : alphaColor(t.colorPrimary, 0.14);

    if (v === "borderless") {
      return { backgroundColor: "transparent", borderWidth: 0, borderRadius: 0 };
    }
    if (v === "underlined") {
      return {
        backgroundColor: disabled ? t.colorBgContainerDisabled : t.colorBgContainer,
        borderWidth: 0,
        borderBottomWidth: t.lineWidth,
        borderBottomColor: disabled ? t.colorBorderDisabled : focused() ? (statusBorder ?? t.colorPrimary) : hovered() ? (statusBorder ?? t.colorPrimaryHover) : (statusBorder ?? t.colorBorder),
        borderRadius: 0,
      };
    }
    if (v === "filled") {
      return {
        backgroundColor: disabled ? t.colorBgContainerDisabled : focused() ? t.colorBgContainer : hovered() ? t.colorFillSecondary : (st === "error" ? t.colorErrorBg : st === "warning" ? t.colorWarningBg : t.colorFillTertiary),
        borderWidth: t.lineWidth,
        borderColor: focused() ? (statusBorder ?? t.colorPrimary) : "transparent",
        borderRadius: m.radius,
      };
    }
    return {
      backgroundColor: disabled ? t.colorBgContainerDisabled : t.colorBgContainer,
      borderWidth: t.lineWidth,
      borderColor: disabled ? t.colorBorderDisabled : focused() ? (statusBorder ?? t.colorPrimary) : hovered() ? (statusBorder ?? t.colorPrimaryHover) : (statusBorder ?? t.colorBorder),
      borderRadius: m.radius,
      boxShadow: focused() && !disabled && t.focusOutline ? `0 0 0 ${t.controlOutlineWidth}px ${statusOutline}` : undefined,
    };
  };

  const compactBorderWidth = () =>
    effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth;

  const compactRadiusStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    if (!p) return undefined;
    const r = metrics().radius;
    if (compact?.compactDirection() === "vertical") {
      return {
        borderTopLeftRadius: p.isFirst ? r : 0,
        borderTopRightRadius: p.isFirst ? r : 0,
        borderBottomLeftRadius: p.isLast ? r : 0,
        borderBottomRightRadius: p.isLast ? r : 0,
      };
    }
    return {
      borderTopLeftRadius: p.isFirst ? r : 0,
      borderBottomLeftRadius: p.isFirst ? r : 0,
      borderTopRightRadius: p.isLast ? r : 0,
      borderBottomRightRadius: p.isLast ? r : 0,
    };
  };

  const compactOverlapStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    if (!p) return undefined;
    const bw = compactBorderWidth();
    const zIndex = focused() ? 2 : hovered() ? 1 : undefined;
    if (compact?.compactDirection() === "vertical") {
      return { marginTop: p.isFirst ? 0 : -bw, zIndex };
    }
    return { marginLeft: p.isFirst ? 0 : -bw, zIndex };
  };

  const addonStyle = (side: "before" | "after"): ViewStyle => {
    const t = token();
    const m = metrics();
    const p = compactPos();
    const isVert = compact?.compactDirection() === "vertical";
    const leftR = p ? (p.isFirst ? m.radius : 0) : m.radius;
    const rightR = p ? (p.isLast ? m.radius : 0) : m.radius;
    return {
      height: m.height,
      paddingHorizontal: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: t.colorFillAlter,
      borderWidth: t.lineWidth,
      borderColor: t.colorBorder,
      borderRightWidth: side === "before" ? 0 : t.lineWidth,
      borderLeftWidth: side === "after" ? 0 : t.lineWidth,
      borderTopLeftRadius: side === "before" ? leftR : 0,
      borderBottomLeftRadius: side === "before" ? (p && isVert ? (p.isLast ? m.radius : 0) : leftR) : 0,
      borderTopRightRadius: side === "after" ? (p && isVert ? (p.isFirst ? m.radius : 0) : rightR) : 0,
      borderBottomRightRadius: side === "after" ? rightR : 0,
      flexShrink: 0,
    };
  };

  const fieldBox = (
    <View
      class={cx(!hasAddon() ? (props.class ?? props.rootClass) : undefined, sem().classes.root)}
      onMouseEnter={() => { if (!effectiveDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      onWheel={(e) => {
        if (!props.changeOnWheel || (!focused() && !hovered())) return;
        if (e.delta.y < 0) handleStep("up", "wheel");
        else if (e.delta.y > 0) handleStep("down", "wheel");
      }}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          minWidth: 90,
          height: metrics().height,
          paddingLeft: metrics().paddingH,
          paddingRight: showControls() ? 0 : metrics().paddingH,
          gap: 6,
          flex: hasAddon() ? 1 : undefined,
          overflow: "hidden",
          transitionProperty: "all",
          transitionDuration: 150,
        },
        boxStyle(),
        !hasAddon() ? compactRadiusStyle() : undefined,
        !hasAddon() ? compactOverlapStyle() : undefined,
        props.addonBefore !== undefined ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } : undefined,
        props.addonAfter !== undefined ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : undefined,
        !hasAddon() ? props.style : undefined,
        sem().styles.root,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View class={sem().classes.prefix} style={mergeStyles({ flexShrink: 0 }, sem().styles.prefix)}>
          {renderNode(props.prefix, { fontSize: metrics().fontSize, color: token().colorText })}
        </View>
      </If>

      <BaseInput
        ref={(n) => {
          inputRef = n;
          if (typeof props.ref === "function") props.ref(n);
        }}
        class={sem().classes.input}
        value={displayText()}
        placeholder={props.placeholder}
        disabled={effectiveDisabled()}
        readonly={effectiveReadonly()}
        autoFocus={props.autoFocus}
        keyboardType="decimal-pad"
        onChange={(e) => {
          typingText.set(e.value);
          props.onInput?.(e.value);
          const parsed = parseRaw(e.value);
          if (parsed !== null) {
            const n = toNum(parsed);
            if (n !== null && (props.min === undefined || n >= Number(props.min)) && (props.max === undefined || n <= Number(props.max))) {
              commit(parsed);
            }
          } else if (e.value.trim() === "") {
            commit(null);
          }
        }}
        onSubmit={(e) => {
          const parsed = parseRaw(e.text);
          typingText.set(null);
          if (parsed !== null) {
            const n = clampVal(toNum(parsed)!, props.min, props.max);
            commit(props.stringMode ? formatWithPrecision(n, props.precision) : n);
          }
          props.onPressEnter?.({ value: e.text, text: e.text });
        }}
        onKeyPress={(e) => {
          if (props.keyboard === false) return;
          if (e.key === "ArrowUp") handleStep("up", "keyboard");
          else if (e.key === "ArrowDown") handleStep("down", "keyboard");
        }}
        onFocus={() => {
          focused.set(true);
          props.onFocus?.();
        }}
        onBlur={() => {
          focused.set(false);
          if (props.changeOnBlur !== false && typingText() !== null) {
            const parsed = parseRaw(typingText()!);
            if (parsed !== null) {
              const clamped = clampVal(toNum(parsed)!, props.min, props.max);
              commit(props.stringMode ? formatWithPrecision(clamped, props.precision) : clamped);
            } else {
              commit(null);
            }
          }
          typingText.set(null);
          props.onBlur?.();
          formCtx.onFieldBlur?.();
        }}
        style={mergeStyles<InputStyle>(
          {
            flex: 1,
            minWidth: 0,
            height: Math.max(16, metrics().height - 4),
            borderWidth: 0,
            paddingHorizontal: 0,
            paddingVertical: 0,
            backgroundColor: "transparent",
            fontSize: metrics().fontSize,
            color: effectiveDisabled() ? token().colorTextDisabled : token().colorText,
            placeholderColor: token().colorTextPlaceholder,
            caretColor: effectiveStatus() === "error" ? token().colorError : token().colorPrimary,
            fontVariant: ["tabular-nums"],
          },
          sem().styles.input,
        )}
      />

      <If when={Boolean(props.allowClear) && !effectiveDisabled() && !effectiveReadonly() && val() !== null}>
        <View
          class={sem().classes.clear}
          accessibilityLabel="Clear"
          role="button"
          onPress={() => {
            typingText.set(null);
            commit(null, true);
            props.onClear?.();
            inputRef?.focus();
          }}
          style={mergeStyles({ flexShrink: 0, cursor: "pointer", paddingRight: showControls() ? 2 : 0 }, sem().styles.clear)}
        >
          {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
            ? renderNode(props.allowClear.clearIcon, { fontSize: 12, color: token().colorTextQuaternary })
            : <Icon name="close-circle-filled" size={14} color={token().colorTextQuaternary} />}
        </View>
      </If>

      <If when={props.suffix !== undefined}>
        <View class={sem().classes.suffix} style={mergeStyles({ flexShrink: 0, paddingRight: showControls() ? 4 : 0 }, sem().styles.suffix)}>
          {renderNode(props.suffix, { fontSize: metrics().fontSize, color: token().colorText })}
        </View>
      </If>

      <If when={showControls()}>
        <View
          class={sem().classes.actions}
          style={mergeStyles(
            {
              width: 22,
              height: "100%",
              borderLeftWidth: effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth,
              borderLeftColor: token().colorBorder,
              flexShrink: 0,
              opacity: hovered() || focused() ? 1 : 0.72,
            },
            sem().styles.actions,
          )}
        >
          <View
            class={sem().classes.action}
            role="button"
            accessibilityLabel="Increase Value"
            accessibilityState={{ disabled: isAtMax() }}
            onPress={() => { if (!isAtMax()) handleStep("up", "handler"); }}
            hoverStyle={!isAtMax() ? { backgroundColor: token().colorFillTertiary } : undefined}
            style={mergeStyles(
              {
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderBottomWidth: token().lineWidth,
                borderBottomColor: token().colorBorder,
                cursor: isAtMax() ? "not-allowed" : "pointer",
              },
              sem().styles.action,
            )}
          >
            {typeof props.controls === "object" && props.controls?.upIcon !== undefined
              ? renderNode(props.controls.upIcon, { fontSize: 9, color: isAtMax() ? token().colorTextDisabled : token().colorIcon })
              : <Icon name="up" size={10} color={isAtMax() ? token().colorTextDisabled : token().colorIcon} />}
          </View>
          <View
            class={sem().classes.action}
            role="button"
            accessibilityLabel="Decrease Value"
            accessibilityState={{ disabled: isAtMin() }}
            onPress={() => { if (!isAtMin()) handleStep("down", "handler"); }}
            hoverStyle={!isAtMin() ? { backgroundColor: token().colorFillTertiary } : undefined}
            style={mergeStyles(
              {
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                cursor: isAtMin() ? "not-allowed" : "pointer",
              },
              sem().styles.action,
            )}
          >
            {typeof props.controls === "object" && props.controls?.downIcon !== undefined
              ? renderNode(props.controls.downIcon, { fontSize: 9, color: isAtMin() ? token().colorTextDisabled : token().colorIcon })
              : <Icon name="down" size={10} color={isAtMin() ? token().colorTextDisabled : token().colorIcon} />}
          </View>
        </View>
      </If>
    </View>
  );

  return (
    <If when={hasAddon()} else={fieldBox}>
      <View
        class={props.class ?? props.rootClass}
        style={mergeStyles({ flexDirection: "row", alignItems: "stretch", width: "100%", minWidth: 90 }, compactOverlapStyle(), props.style)}
      >
        <If when={props.addonBefore !== undefined}>
          <View style={addonStyle("before")}>
            {renderNode(props.addonBefore, { fontSize: metrics().fontSize, color: token().colorText })}
          </View>
        </If>
        {fieldBox}
        <If when={props.addonAfter !== undefined}>
          <View style={addonStyle("after")}>
            {renderNode(props.addonAfter, { fontSize: metrics().fontSize, color: token().colorText })}
          </View>
        </If>
      </View>
    </If>
  );
}

export default InputNumber;
