import { cleanup, computed, signal, View } from "nsh";
import type { InputRef, InputStyle, JSX, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { getFieldBoxStyle, motionDuration, resolveControlStatus, resolveControlVariant } from "../_internal";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, type VariantType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { CloseCircleFilled, Down, Minus, Plus, renderTintedNode, Up } from "../_icons";
import { getCompactRadiusStyle, useCompactItem } from "../space/context";
import { useToken } from "../../theme";
import type { ValueType, InputNumberStatus, InputNumberStepContext, InputNumberProps } from "./types";

export type { ValueType, InputNumberStatus, InputNumberStepContext, InputNumberSemanticName, InputNumberProps } from "./types";

const EXP_SPLIT_RE = /[eE]-/;

function getDecimalPlaces(v: ValueType): number {
  const s = String(v);
  if (s.includes("e-") || s.includes("E-")) {
    const [base, exp] = s.split(EXP_SPLIT_RE);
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

interface ParsedDecimal {
  sign: -1 | 1;
  digits: bigint;
  scale: number;
}

const ZERO_BIG = BigInt(0);
const TEN_BIG = BigInt(10);

function parseDecimalStr(raw: string): ParsedDecimal | null {
  const s = raw.trim();
  if (!s || s === "-" || s === "+" || s === "." || s === "-." || s === "+.") return null;
  const m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
  if (!m || (!m[2] && !m[3])) return null;
  const sign: -1 | 1 = m[1] === "-" ? -1 : 1;
  const intPart = m[2] || "0";
  const fracPart = m[3] || "";
  const exp = m[4] ? Number(m[4]) : 0;
  let scale = fracPart.length - exp;
  let combined = intPart + fracPart;
  if (scale < 0) {
    combined += "0".repeat(-scale);
    scale = 0;
  }
  return { sign, digits: BigInt(combined), scale };
}

function formatDecimal(d: ParsedDecimal, precision?: number, decSep = "."): string {
  const isNeg = d.sign < 0 && d.digits !== ZERO_BIG;
  const s = d.digits.toString().padStart(d.scale + 1, "0");
  const intStr = d.scale > 0 ? s.slice(0, s.length - d.scale) : s;
  let fracStr = d.scale > 0 ? s.slice(s.length - d.scale) : "";
  if (precision !== undefined) {
    if (fracStr.length < precision) fracStr = fracStr.padEnd(precision, "0");
    else if (fracStr.length > precision) fracStr = fracStr.slice(0, precision);
  }
  const body = fracStr.length > 0 ? `${intStr}${decSep}${fracStr}` : intStr;
  return isNeg ? `-${body}` : body;
}

function compareDecimalStrings(a: string, b: string): number {
  const da = parseDecimalStr(a);
  const db = parseDecimalStr(b);
  if (!da || !db) return 0;
  const maxScale = Math.max(da.scale, db.scale);
  const va = BigInt(da.sign) * da.digits * (TEN_BIG ** BigInt(maxScale - da.scale));
  const vb = BigInt(db.sign) * db.digits * (TEN_BIG ** BigInt(maxScale - db.scale));
  return va < vb ? -1 : va > vb ? 1 : 0;
}

function addDecimalStrings(a: string, b: string, precision?: number): string {
  const da = parseDecimalStr(a) ?? parseDecimalStr("0")!;
  const db = parseDecimalStr(b) ?? parseDecimalStr("0")!;
  const maxScale = Math.max(da.scale, db.scale);
  const va = BigInt(da.sign) * da.digits * (TEN_BIG ** BigInt(maxScale - da.scale));
  const vb = BigInt(db.sign) * db.digits * (TEN_BIG ** BigInt(maxScale - db.scale));
  const sum = va + vb;
  return formatDecimal(
    { sign: sum < ZERO_BIG ? -1 : 1, digits: sum < ZERO_BIG ? -sum : sum, scale: maxScale },
    precision,
  );
}

function clampDecimalString(valStr: string, min: ValueType | undefined, max: ValueType | undefined): string {
  let out = valStr;
  if (min !== undefined && min !== "" && parseDecimalStr(String(min)) && compareDecimalStrings(out, String(min)) < 0) {
    out = String(min);
  }
  if (max !== undefined && max !== "" && parseDecimalStr(String(max)) && compareDecimalStrings(out, String(max)) > 0) {
    out = String(max);
  }
  return out;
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
  const { compact, compactPos } = useCompactItem("input-number");
  if (formCtx.registerFeedbackHost) {
    const unregister = formCtx.registerFeedbackHost();
    cleanup(unregister);
  }
  const focused = signal(false);
  const hovered = signal(false);
  const clearHovered = signal(false);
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
  const effectiveVariant = () => resolveControlVariant(props.variant, props.bordered, cfg.variant());
  const effectiveStatus = (): InputNumberStatus => resolveControlStatus(props.status, formCtx.status());
  const effectiveDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const effectiveReadonly = () => Boolean(props.readonly ?? props.readOnly);
  const isSpinner = () => props.mode === "spinner";
  const showControls = () => props.controls !== false && !effectiveDisabled() && !effectiveReadonly();
  const showSpinnerControls = () => props.controls !== false;
  const isDecDisabled = () => effectiveDisabled() || effectiveReadonly() || isAtMin();
  const isIncDisabled = () => effectiveDisabled() || effectiveReadonly() || isAtMax();
  const isOutOfRange = () => {
    const cur = val();
    if (cur === null || cur === undefined || cur === "") return false;
    if (props.stringMode) {
      const s = String(cur);
      if (!parseDecimalStr(s)) return false;
      if (props.min !== undefined && props.min !== "" && parseDecimalStr(String(props.min)) && compareDecimalStrings(s, String(props.min)) < 0) return true;
      if (props.max !== undefined && props.max !== "" && parseDecimalStr(String(props.max)) && compareDecimalStrings(s, String(props.max)) > 0) return true;
      return false;
    }
    const curN = toNum(cur);
    if (curN === null) return false;
    const minN = toNum(props.min);
    const maxN = toNum(props.max);
    return (minN !== null && curN < minN) || (maxN !== null && curN > maxN);
  };
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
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
        const cleaned = props.parser ? String(props.parser(rawTyping)) : rawTyping;
        return props.formatter(cleaned, { userTyping: true, input: rawTyping });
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
    if (props.stringMode) {
      const stepStr = String(props.step ?? 1);
      const signedStep = type === "up" ? stepStr : (stepStr.startsWith("-") ? stepStr.slice(1) : `-${stepStr}`);
      const curRaw = typingText() !== null ? parseRaw(typingText()!) : val();
      const baseStr = curRaw !== null && curRaw !== undefined && curRaw !== "" ? String(curRaw) : "0";
      const added = addDecimalStrings(baseStr, signedStep, props.precision);
      const clampedStr = clampDecimalString(added, props.min, props.max);
      typingText.set(null);
      commit(clampedStr, true);
      props.onStep?.(clampedStr, { offset: props.step ?? 1, type, emitter });
      return;
    }
    const stepNum = toNum(props.step ?? 1) ?? 1;
    const curNum = toNum(typingText() !== null ? parseRaw(typingText()!) : val());
    const delta = type === "up" ? stepNum : -stepNum;
    const base = curNum ?? 0;
    const rawNext = safeAdd(base, delta, props.precision);
    const clamped = clampVal(rawNext, props.min, props.max);
    typingText.set(null);
    commit(clamped, true);
    props.onStep?.(clamped, { offset: props.step ?? 1, type, emitter });
  };

  const isAtMax = () => {
    const cur = val();
    if (cur === null || cur === undefined || cur === "" || props.max === undefined || props.max === "") return false;
    if (props.stringMode) {
      const s = String(cur);
      const m = String(props.max);
      return Boolean(parseDecimalStr(s) && parseDecimalStr(m)) && compareDecimalStrings(s, m) >= 0;
    }
    const maxN = toNum(props.max);
    const curN = toNum(cur);
    return maxN !== null && curN !== null && curN >= maxN;
  };
  const isAtMin = () => {
    const cur = val();
    if (cur === null || cur === undefined || cur === "" || props.min === undefined || props.min === "") return false;
    if (props.stringMode) {
      const s = String(cur);
      const m = String(props.min);
      return Boolean(parseDecimalStr(s) && parseDecimalStr(m)) && compareDecimalStrings(s, m) <= 0;
    }
    const minN = toNum(props.min);
    const curN = toNum(cur);
    return minN !== null && curN !== null && curN <= minN;
  };

  const boxStyle = (): ViewStyle =>
    getFieldBoxStyle(
      effectiveVariant(),
      effectiveStatus(),
      focused(),
      hovered(),
      effectiveDisabled(),
      metrics().radius,
      token(),
      { simple: true },
    );

  const compactBorderWidth = () =>
    effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth;

  const compactRadiusStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    return p ? getCompactRadiusStyle(metrics().radius, p, compact?.compactDirection() === "vertical", 0, cfg.direction() === "rtl") : undefined;
  };

  const compactOverlapStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    if (!p) return undefined;
    const bw = compactBorderWidth();
    const z = focused() ? 2 : hovered() ? 1 : undefined;
    const base: ViewStyle = compact?.compactDirection() === "vertical"
      ? { marginTop: p.isFirst ? 0 : -bw }
      : cfg.direction() === "rtl"
        ? { marginRight: p.isFirst ? 0 : -bw }
        : { marginLeft: p.isFirst ? 0 : -bw };
    if (z !== undefined) base.zIndex = z;
    return base;
  };

  const affixColor = () => {
    const t = token();
    const st = effectiveStatus();
    if (st === "error") return t.colorErrorAffix;
    if (st === "warning") return t.colorWarningAffix;
    return t.colorText;
  };

  const addonStyle = (side: "before" | "after"): ViewStyle => {
    const t = token();
    const m = metrics();
    const v = effectiveVariant();
    const p = compactPos();
    const isVert = compact?.compactDirection() === "vertical";
    const leftR = p ? (p.isFirst ? m.radius : 0) : m.radius;
    const rightR = p ? (p.isLast ? m.radius : 0) : m.radius;
    return {
      height: m.height,
      paddingHorizontal: 11,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: v === "borderless" || v === "underlined" ? "transparent" : v === "filled" ? t.colorFillTertiary : t.colorFillAlter,
      borderWidth: v === "borderless" || v === "underlined" ? 0 : t.lineWidth,
      borderBottomWidth: v === "borderless" ? 0 : t.lineWidth,
      borderColor: v === "filled" ? "transparent" : t.colorBorder,
      borderRightWidth: side === "before" ? 0 : v === "borderless" || v === "underlined" ? 0 : t.lineWidth,
      borderLeftWidth: side === "after" ? 0 : v === "borderless" || v === "underlined" ? 0 : t.lineWidth,
      borderTopLeftRadius: side === "before" && v !== "underlined" ? leftR : 0,
      borderBottomLeftRadius: side === "before" && v !== "underlined" ? (p && isVert ? (p.isLast ? m.radius : 0) : leftR) : 0,
      borderTopRightRadius: side === "after" && v !== "underlined" ? (p && isVert ? (p.isFirst ? m.radius : 0) : rightR) : 0,
      borderBottomRightRadius: side === "after" && v !== "underlined" ? rightR : 0,
      flexShrink: 0,
    };
  };

  const fieldBox = (
    <View
      class={cx(!hasAddon() ? (props.class ?? props.rootClass) : undefined, sem().classes.root)}
      onMouseEnter={() => { if (!effectiveDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      onWheel={(e) => {
        if (!props.changeOnWheel || !focused()) return;
        if (e.delta.y < 0) handleStep("up", "wheel");
        else if (e.delta.y > 0) handleStep("down", "wheel");
      }}
      style={mergeStyles(
        {
          position: "relative",
          flexDirection: "row",
          alignItems: "center",
          minWidth: isSpinner() ? undefined : 90,
          height: metrics().height,
          paddingLeft: isSpinner() ? 0 : metrics().paddingH,
          paddingRight: isSpinner() ? 0 : metrics().paddingH,
          gap: isSpinner() ? 0 : 4,
          flex: hasAddon() ? 1 : undefined,
          overflow: "hidden",
          transitionProperty: "colors",
          transitionDuration: motionDuration(token(), 200),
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
      <If when={isSpinner() && showSpinnerControls()}>
        <View
          class={sem().classes.action}
          role="button"
          accessibilityLabel="Decrease Value"
          accessibilityState={{ disabled: isDecDisabled() }}
          onPress={() => { if (!isDecDisabled()) handleStep("down", "handler"); }}
          hoverStyle={!isDecDisabled() ? { backgroundColor: token().colorFillTertiary } : undefined}
          style={mergeStyles(
            {
              height: "100%",
              paddingHorizontal: metrics().paddingH,
              alignItems: "center",
              justifyContent: "center",
              borderRightWidth: effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth,
              borderRightColor: token().colorBorder,
              cursor: isDecDisabled() ? "not-allowed" : "pointer",
              flexShrink: 0,
              transitionProperty: "colors",
              transitionDuration: motionDuration(token(), 200),
            },
            sem().styles.action,
          )}
        >
          {typeof props.controls === "object" && props.controls?.downIcon !== undefined
            ? renderTintedNode(props.controls.downIcon, () => (isDecDisabled() ? token().colorTextDisabled : token().colorIcon), { fontSize: 12, color: isDecDisabled() ? token().colorTextDisabled : token().colorIcon })
            : <Minus size={12} color={isDecDisabled() ? token().colorTextDisabled : token().colorIcon} />}
        </View>
      </If>

      <If when={props.prefix !== undefined}>
        <View class={sem().classes.prefix} style={mergeStyles({ flexShrink: 0 }, sem().styles.prefix)}>
          {renderTintedNode(props.prefix, affixColor, { fontSize: metrics().fontSize, color: affixColor() })}
        </View>
      </If>

      <BaseInput
        ref={(n) => {
          inputRef = n;
          formCtx.registerInputRef?.(n);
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
            commit(parsed);
          } else if (e.value.trim() === "") {
            commit(null);
          }
        }}
        onSubmit={(e) => {
          const parsed = parseRaw(e.text);
          typingText.set(null);
          if (parsed !== null) {
            if (props.stringMode) {
              const clamped = clampDecimalString(String(parsed), props.min, props.max);
              const dec = props.precision !== undefined ? parseDecimalStr(clamped) : null;
              commit(dec && props.precision !== undefined ? formatDecimal(dec, props.precision) : clamped);
            } else {
              const clamped = clampVal(toNum(parsed)!, props.min, props.max);
              const rounded = props.precision !== undefined ? Number(clamped.toFixed(props.precision)) : clamped;
              commit(rounded);
            }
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
            const rawStr = typingText()!;
            if (rawStr.trim() === "") {
              commit(null);
            } else {
              const parsed = parseRaw(rawStr);
              if (parsed !== null) {
                if (props.stringMode) {
                  const clamped = clampDecimalString(String(parsed), props.min, props.max);
                  const dec = props.precision !== undefined ? parseDecimalStr(clamped) : null;
                  commit(dec && props.precision !== undefined ? formatDecimal(dec, props.precision) : clamped);
                } else {
                  const clamped = clampVal(toNum(parsed)!, props.min, props.max);
                  const rounded = props.precision !== undefined ? Number(clamped.toFixed(props.precision)) : clamped;
                  commit(rounded);
                }
              }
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
            paddingRight:
              !isSpinner() &&
              showControls() &&
              (hovered() || focused()) &&
              props.suffix === undefined &&
              !(formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)) &&
              !(Boolean(props.allowClear) && !effectiveDisabled() && !effectiveReadonly() && val() !== null && val() !== "")
                ? 18
                : 0,
            paddingVertical: 0,
            backgroundColor: "transparent",
            fontSize: metrics().fontSize,
            color: effectiveDisabled() ? token().colorTextDisabled : isOutOfRange() ? token().colorError : token().colorText,
            textAlign: isSpinner() ? "center" : undefined,
            placeholderColor: token().colorTextPlaceholder,
            caretColor: effectiveStatus() === "error" || isOutOfRange() ? token().colorError : token().colorPrimary,
            fontVariant: ["tabular-nums"],
            transitionProperty: "color",
            transitionDuration: motionDuration(token(), 200),
          },
          sem().styles.input,
        )}
      />

      <If when={Boolean(props.allowClear) && !effectiveDisabled() && !effectiveReadonly() && val() !== null && val() !== ""}>
        <View
          class={sem().classes.clear}
          accessibilityLabel="Clear"
          role="button"
          onMouseEnter={() => clearHovered.set(true)}
          onMouseLeave={() => clearHovered.set(false)}
          onPress={() => {
            typingText.set(null);
            commit(null, true);
            props.onClear?.();
            inputRef?.focus();
          }}
          style={mergeStyles(
            {
              flexShrink: 0,
              cursor: "pointer",
              paddingRight:
                !isSpinner() &&
                showControls() &&
                (hovered() || focused()) &&
                props.suffix === undefined &&
                !(formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon))
                  ? 18
                  : 0,
              transitionProperty: "colors",
              transitionDuration: motionDuration(token(), 200),
            },
            sem().styles.clear,
          )}
        >
          {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
            ? renderTintedNode(props.allowClear.clearIcon, () => (clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary), { fontSize: 12, color: clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary })
            : <CloseCircleFilled size={12} color={clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary} />}
        </View>
      </If>

      <If when={formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)}>
        <View
          style={{
            flexShrink: 0,
            paddingRight: !isSpinner() && showControls() && (hovered() || focused()) && props.suffix === undefined ? 18 : 0,
          }}
        >
          {() => formCtx.feedbackIcon!()}
        </View>
      </If>

      <If when={props.suffix !== undefined}>
        <View
          class={sem().classes.suffix}
          style={mergeStyles(
            {
              flexShrink: 0,
              paddingRight: !isSpinner() && showControls() && (hovered() || focused()) ? 18 : 0,
              transitionProperty: "colors",
              transitionDuration: motionDuration(token(), 200),
            },
            sem().styles.suffix,
          )}
        >
          {renderTintedNode(props.suffix, affixColor, { fontSize: metrics().fontSize, color: affixColor() })}
        </View>
      </If>

      <If when={isSpinner() && showSpinnerControls()}>
        <View
          class={sem().classes.action}
          role="button"
          accessibilityLabel="Increase Value"
          accessibilityState={{ disabled: isIncDisabled() }}
          onPress={() => { if (!isIncDisabled()) handleStep("up", "handler"); }}
          hoverStyle={!isIncDisabled() ? { backgroundColor: token().colorFillTertiary } : undefined}
          style={mergeStyles(
            {
              height: "100%",
              paddingHorizontal: metrics().paddingH,
              alignItems: "center",
              justifyContent: "center",
              borderLeftWidth: effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth,
              borderLeftColor: token().colorBorder,
              cursor: isIncDisabled() ? "not-allowed" : "pointer",
              flexShrink: 0,
              transitionProperty: "colors",
              transitionDuration: motionDuration(token(), 200),
            },
            sem().styles.action,
          )}
        >
          {typeof props.controls === "object" && props.controls?.upIcon !== undefined
            ? renderTintedNode(props.controls.upIcon, () => (isIncDisabled() ? token().colorTextDisabled : token().colorIcon), { fontSize: 12, color: isIncDisabled() ? token().colorTextDisabled : token().colorIcon })
            : <Plus size={12} color={isIncDisabled() ? token().colorTextDisabled : token().colorIcon} />}
        </View>
      </If>

      <If when={!isSpinner() && showControls()}>
        <View
          class={sem().classes.actions}
          style={mergeStyles(
            {
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              width: 22,
              backgroundColor:
                effectiveVariant() === "borderless" || effectiveVariant() === "underlined"
                  ? "transparent"
                  : effectiveVariant() === "filled" && !focused()
                    ? (token().isDark ? token().colorFillSecondary : token().colorBorderSecondary)
                    : token().colorBgContainer,
              borderLeftWidth: effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth,
              borderLeftColor: token().colorBorder,
              flexShrink: 0,
              opacity: hovered() || focused() ? 1 : 0,
              pointerEvents: hovered() || focused() ? "auto" : "none",
              transitionProperty: "opacity",
              transitionDuration: motionDuration(token(), 200),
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
            hoverStyle={!isAtMax() ? { backgroundColor: token().colorFillQuaternary } : undefined}
            style={mergeStyles(
              {
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderBottomWidth: token().lineWidth,
                borderBottomColor: token().colorBorder,
                cursor: isAtMax() ? "not-allowed" : "pointer",
                transitionProperty: "colors",
                transitionDuration: motionDuration(token(), 200),
              },
              sem().styles.action,
            )}
          >
            {typeof props.controls === "object" && props.controls?.upIcon !== undefined
              ? renderTintedNode(props.controls.upIcon, () => (isAtMax() ? token().colorTextDisabled : token().colorIcon), { fontSize: 8, color: isAtMax() ? token().colorTextDisabled : token().colorIcon })
              : <Up size={8} color={isAtMax() ? token().colorTextDisabled : token().colorIcon} />}
          </View>
          <View
            class={sem().classes.action}
            role="button"
            accessibilityLabel="Decrease Value"
            accessibilityState={{ disabled: isAtMin() }}
            onPress={() => { if (!isAtMin()) handleStep("down", "handler"); }}
            hoverStyle={!isAtMin() ? { backgroundColor: token().colorFillQuaternary } : undefined}
            style={mergeStyles(
              {
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                cursor: isAtMin() ? "not-allowed" : "pointer",
                transitionProperty: "colors",
                transitionDuration: motionDuration(token(), 200),
              },
              sem().styles.action,
            )}
          >
            {typeof props.controls === "object" && props.controls?.downIcon !== undefined
              ? renderTintedNode(props.controls.downIcon, () => (isAtMin() ? token().colorTextDisabled : token().colorIcon), { fontSize: 8, color: isAtMin() ? token().colorTextDisabled : token().colorIcon })
              : <Down size={8} color={isAtMin() ? token().colorTextDisabled : token().colorIcon} />}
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
            {renderTintedNode(props.addonBefore, () => token().colorText, { fontSize: metrics().fontSize, color: token().colorText })}
          </View>
        </If>
        {fieldBox}
        <If when={props.addonAfter !== undefined}>
          <View style={addonStyle("after")}>
            {renderTintedNode(props.addonAfter, () => token().colorText, { fontSize: metrics().fontSize, color: token().colorText })}
          </View>
        </If>
      </View>
    </If>
  );
}

export default InputNumber;
