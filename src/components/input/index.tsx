import { cleanup, computed, effect, signal, Text, View } from "nsh";
import type { InputRef, InputStyle, JSX, KeyboardType, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { getFieldBoxStyle, motionDuration, resolveControlStatus, resolveControlVariant, useWave } from "../_internal";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, type VariantType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { CloseCircleFilled, Eye, EyeInvisible, Loading, renderTintedNode, Search } from "../_icons";
import { getCompactRadiusStyle, SpaceCompactContext, useCompactItem, type SpaceCompactPosition } from "../space/context";
import { useToken } from "../../theme";
import type { InputStatus, InputChangeEvent, InputCountConfig, InputProps, TextAreaProps, InputPasswordProps, InputSearchProps, InputOTPProps, InputGroupProps } from "./types";

export type { InputStatus, AllowClearConfig, InputChangeEvent, InputCountConfig, InputSemanticName, InputSemanticClassNames, InputSemanticStyles, InputProps, TextAreaSemanticName, TextAreaProps, VisibilityToggle, InputPasswordProps, InputSearchProps, OTPSemanticName, InputOTPProps, InputGroupProps } from "./types";

function getSizeMetrics(size: "small" | "middle" | "large", t: ReturnType<ReturnType<typeof useToken>["token"]>) {
  if (size === "small") {
    return {
      height: t.controlHeightSM,
      paddingHorizontal: 7,
      paddingVertical: 1,
      fontSize: t.fontSize,
      borderRadius: t.borderRadiusSM,
      lineHeight: Math.round(t.fontSize * t.lineHeight),
    };
  }
  if (size === "large") {
    return {
      height: t.controlHeightLG,
      paddingHorizontal: 11,
      paddingVertical: 7,
      fontSize: t.fontSizeLG,
      borderRadius: t.borderRadiusLG,
      lineHeight: Math.round(t.fontSizeLG * t.lineHeightLG),
    };
  }
  return {
    height: t.controlHeight,
    paddingHorizontal: 11,
    paddingVertical: 4,
    fontSize: t.fontSize,
    borderRadius: t.borderRadius,
    lineHeight: Math.round(t.fontSize * t.lineHeight),
  };
}

function mapTypeToKeyboard(type?: string): KeyboardType | undefined {
  switch (type) {
    case "number": return "decimal-pad";
    case "tel": return "phone-pad";
    case "email": return "email-address";
    case "url": return "url";
    default: return undefined;
  }
}

function stringValue(val: string | number | undefined): string | undefined {
  if (val === undefined) return undefined;
  return String(val);
}

function toCountLength(str: string, cfg?: InputCountConfig): number {
  if (cfg?.strategy) return cfg.strategy(str);
  return Array.from(str).length;
}

function InputComponent(props: InputProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const { compact, compactPos } = useCompactItem("input");
  if (formCtx.registerFeedbackHost) {
    const unregister = formCtx.registerFeedbackHost();
    cleanup(unregister);
  }
  const focused = signal(false);
  const hovered = signal(false);
  const clearHovered = signal(false);
  let inputRef: InputRef | null = null;

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<string>("", {
    value: () => {
      if (props.value !== undefined) return stringValue(props.value);
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined || fv === null ? "" : stringValue(fv as string | number);
      }
      return undefined;
    },
    defaultValue: () => stringValue(props.defaultValue) ?? "",
  });

  const effectiveSize = () => normalizeSize(props.size ?? compact?.compactSize() ?? cfg.componentSize());
  const effectiveVariant = () => resolveControlVariant(props.variant, props.bordered, cfg.variant());
  const effectiveStatus = () => resolveControlStatus(props.status, formCtx.status());
  const effectiveDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const effectiveReadonly = () => Boolean(props.readonly ?? props.readOnly);
  const effectiveMaxLength = () => props.count?.max ?? props.maxLength ?? props.maxlength;
  const metrics = computed(() => getSizeMetrics(effectiveSize(), token()));
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const hasAddon = () => Boolean(props.addonBefore !== undefined || props.addonAfter !== undefined);
  const affixColor = () => {
    const t = token();
    const st = effectiveStatus();
    if (st === "error") return t.colorErrorAffix;
    if (st === "warning") return t.colorWarningAffix;
    return t.colorText;
  };
  const compactBorderWidth = () =>
    effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth;
  const compactRadiusStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    return p ? getCompactRadiusStyle(metrics().borderRadius, p, compact?.compactDirection() === "vertical", 0, cfg.direction() === "rtl") : undefined;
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

  const countLength = () => toCountLength(val(), props.count);
  const countExceeded = () => {
    const max = effectiveMaxLength();
    return max !== undefined && countLength() > max;
  };
  const showCountNode = () => Boolean(props.showCount || props.count?.show);

  const emitChange = (nextRaw: string) => {
    let next = nextRaw;
    const max = props.count?.max;
    if (max !== undefined && props.count?.exceedFormatter && toCountLength(next, props.count) > max) {
      next = props.count.exceedFormatter(next, { max });
    }
    setVal(next);
    const ev: InputChangeEvent = { value: next, target: { value: next } };
    props.onChange?.(ev);
    props.onInput?.(ev);
    formCtx.onFieldChange?.(next);
  };

  const handleClear = () => {
    if (effectiveDisabled() || effectiveReadonly()) return;
    emitChange("");
    props.onClear?.();
    inputRef?.focus();
  };

  const attachRef = (node: InputRef) => {
    inputRef = node;
    formCtx.registerInputRef?.(node);
    if (typeof props.ref === "function") props.ref(node);
  };

  const renderCount = (): JSX.Element => {
    const t = token();
    const max = effectiveMaxLength();
    const showProp = props.count?.show ?? props.showCount;
    const info = { value: val(), count: countLength(), maxLength: max };
    if (typeof showProp === "function") {
      return (
        <View class={sem().classes.count} style={{ flexShrink: 0, justifyContent: "center" }}>
          {renderNode(showProp(info), mergeStyles({ fontSize: t.fontSizeSM, color: countExceeded() ? t.colorError : t.colorTextDescription }, sem().styles.count))}
        </View>
      );
    }
    const label = max !== undefined ? `${countLength()} / ${max}` : String(countLength());
    return (
      <Text
        class={sem().classes.count}
        style={mergeStyles(
          {
            fontSize: t.fontSizeSM,
            color: countExceeded() ? t.colorError : t.colorTextDescription,
            flexShrink: 0,
            fontVariant: ["tabular-nums"],
          },
          sem().styles.count,
        )}
      >
        {label}
      </Text>
    );
  };

  const addonStyle = (side: "before" | "after"): ViewStyle => {
    const t = token();
    const m = metrics();
    const v = effectiveVariant();
    const p = compactPos();
    const isVert = compact?.compactDirection() === "vertical";
    const leftR = p ? (isVert ? (p.isFirst ? m.borderRadius : 0) : (p.isFirst ? m.borderRadius : 0)) : m.borderRadius;
    const rightR = p ? (isVert ? (p.isLast ? m.borderRadius : 0) : (p.isLast ? m.borderRadius : 0)) : m.borderRadius;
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
      borderBottomLeftRadius: side === "before" && v !== "underlined" ? (p && isVert ? (p.isLast ? m.borderRadius : 0) : leftR) : 0,
      borderTopRightRadius: side === "after" && v !== "underlined" ? (p && isVert ? (p.isFirst ? m.borderRadius : 0) : rightR) : 0,
      borderBottomRightRadius: side === "after" && v !== "underlined" ? rightR : 0,
      flexShrink: 0,
    };
  };

  const fieldBox = (
    <View
      class={cx(!hasAddon() ? (props.class ?? props.rootClass) : undefined, sem().classes.root)}
      onMouseEnter={() => { if (!effectiveDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      style={mergeStyles(
        {
          display: !hasAddon() && props.hidden ? "none" : "flex",
          flexDirection: "row",
          alignItems: "center",
          height: metrics().height,
          paddingHorizontal: metrics().paddingHorizontal,
          gap: 4,
          flex: hasAddon() ? 1 : undefined,
          transitionProperty: "colors",
          transitionDuration: motionDuration(token(), 200),
        },
        getFieldBoxStyle(
          effectiveVariant(),
          effectiveStatus(),
          focused(),
          hovered(),
          effectiveDisabled(),
          metrics().borderRadius,
          token(),
        ),
        !hasAddon() ? compactRadiusStyle() : undefined,
        !hasAddon() ? compactOverlapStyle() : undefined,
        props.addonBefore !== undefined ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } : undefined,
        props.addonAfter !== undefined ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : undefined,
        !hasAddon() ? props.style : undefined,
        sem().styles.root,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View class={sem().classes.prefix} style={mergeStyles({ flexShrink: 0, alignItems: "center", justifyContent: "center" }, sem().styles.prefix)}>
          {renderTintedNode(props.prefix, affixColor, { fontSize: metrics().fontSize, color: affixColor() })}
        </View>
      </If>

      <BaseInput
        ref={attachRef}
        class={sem().classes.input}
        value={val()}
        placeholder={props.placeholder}
        disabled={effectiveDisabled()}
        readonly={effectiveReadonly()}
        masked={props.masked ?? props.type === "password"}
        maxLength={props.count?.exceedFormatter ? undefined : effectiveMaxLength()}
        keyboardType={props.keyboardType ?? mapTypeToKeyboard(props.type)}
        returnKeyType={props.returnKeyType}
        autoFocus={props.autoFocus}
        selectTextOnFocus={props.selectTextOnFocus}
        autoComplete={props.autoComplete as never}
        onChange={(e) => emitChange(e.value)}
        onSubmit={(e) => {
          props.onSubmit?.(e);
          props.onPressEnter?.({ value: e.text, text: e.text });
        }}
        onFocus={() => {
          focused.set(true);
          props.onFocus?.();
        }}
        onBlur={() => {
          focused.set(false);
          props.onBlur?.();
          formCtx.onFieldBlur?.();
        }}
        onKeyPress={props.onKeyPress}
        onCompositionChange={props.onCompositionChange}
        style={mergeStyles<InputStyle>(
          {
            flex: 1,
            minWidth: 0,
            height: Math.max(16, metrics().height - 4),
            paddingVertical: 0,
            paddingHorizontal: 0,
            margin: 0,
            borderWidth: 0,
            backgroundColor: "transparent",
            fontSize: metrics().fontSize,
            color: effectiveDisabled() ? token().colorTextDisabled : token().colorText,
            placeholderColor: token().colorTextPlaceholder,
            caretColor: effectiveStatus() === "error" ? token().colorError : token().colorPrimary,
          },
          sem().styles.input,
        )}
      />

      <If when={Boolean(props.allowClear) && !effectiveDisabled() && !effectiveReadonly() && val().length > 0}>
        <View
          class={sem().classes.clear}
          accessibilityLabel="Clear"
          role="button"
          onMouseEnter={() => clearHovered.set(true)}
          onMouseLeave={() => clearHovered.set(false)}
          onPress={handleClear}
          style={mergeStyles(
            {
              flexShrink: 0,
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            },
            sem().styles.clear,
          )}
        >
          {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
            ? renderTintedNode(props.allowClear.clearIcon, () => (clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary), { fontSize: 12, color: clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary })
            : <CloseCircleFilled size={12} color={clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary} />}
        </View>
      </If>

      <If when={showCountNode()}>{renderCount()}</If>

      <If when={formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)}>
        {() => formCtx.feedbackIcon!()}
      </If>

      <If when={props.suffix !== undefined}>
        <View class={sem().classes.suffix} style={mergeStyles({ flexShrink: 0, alignItems: "center", justifyContent: "center" }, sem().styles.suffix)}>
          {renderTintedNode(props.suffix, affixColor, { fontSize: metrics().fontSize, color: affixColor() })}
        </View>
      </If>
    </View>
  );

  return (
    <If when={hasAddon()} else={fieldBox}>
      <View
        class={props.class ?? props.rootClass}
        style={mergeStyles(
          {
            display: props.hidden ? "none" : "flex",
            flexDirection: "row",
            alignItems: "stretch",
            width: "100%",
          },
          compactOverlapStyle(),
          props.style,
        )}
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

// ---------------------------------------------------------------------------
// TextArea
// ---------------------------------------------------------------------------

export function TextArea(props: TextAreaProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  if (formCtx.registerFeedbackHost) {
    const unregister = formCtx.registerFeedbackHost();
    cleanup(unregister);
  }
  const focused = signal(false);
  const hovered = signal(false);
  const clearHovered = signal(false);
  const measuredHeight = signal<number | null>(null);
  let areaRef: InputRef | null = null;

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<string>("", {
    value: () => {
      if (props.value !== undefined) return stringValue(props.value);
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined || fv === null ? "" : stringValue(fv as string | number);
      }
      return undefined;
    },
    defaultValue: () => stringValue(props.defaultValue) ?? "",
  });

  const effectiveSize = () => normalizeSize(props.size ?? cfg.componentSize());
  const effectiveVariant = () => resolveControlVariant(props.variant, props.bordered, cfg.variant());
  const effectiveStatus = () => resolveControlStatus(props.status, formCtx.status());
  const effectiveDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const effectiveReadonly = () => Boolean(props.readonly ?? props.readOnly);
  const effectiveMaxLength = () => props.count?.max ?? props.maxLength ?? props.maxlength;
  const metrics = computed(() => getSizeMetrics(effectiveSize(), token()));
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const countLength = () => toCountLength(val(), props.count);
  const countExceeded = () => {
    const max = effectiveMaxLength();
    return max !== undefined && countLength() > max;
  };
  const showCountNode = () => Boolean(props.showCount || props.count?.show);

  const computedHeight = (): number => {
    const m = metrics();
    const rowH = m.lineHeight;
    const padV = m.paddingVertical * 2;
    const baseRows = props.rows ?? 3;
    const auto = props.autoSize;
    if (!auto) return Math.max(m.height, baseRows * rowH + padV);
    const minRows = typeof auto === "object" && auto.minRows ? auto.minRows : (props.rows ?? 1);
    const maxRows = typeof auto === "object" && auto.maxRows ? auto.maxRows : undefined;
    const borderExtra = token().lineWidth * 2;
    const minH = minRows * rowH + padV + borderExtra;
    const maxH = maxRows !== undefined ? maxRows * rowH + padV + borderExtra : undefined;
    const rawH = measuredHeight() !== null ? measuredHeight()! + padV + borderExtra : minH;
    const clamped = Math.max(minH, rawH);
    return maxH !== undefined ? Math.min(maxH, clamped) : clamped;
  };

  const emitChange = (nextRaw: string) => {
    let next = nextRaw;
    const max = props.count?.max;
    if (max !== undefined && props.count?.exceedFormatter && toCountLength(next, props.count) > max) {
      next = props.count.exceedFormatter(next, { max });
    }
    setVal(next);
    const ev: InputChangeEvent = { value: next, target: { value: next } };
    props.onChange?.(ev);
    props.onInput?.(ev);
    formCtx.onFieldChange?.(next);
  };

  return (
    <View
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      onMouseEnter={() => { if (!effectiveDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      style={mergeStyles(
        {
          position: "relative",
          width: "100%",
        },
        props.style,
        sem().styles.root,
      )}
    >
      <View
        style={mergeStyles(
          {
            position: "relative",
            paddingHorizontal: metrics().paddingHorizontal,
            paddingVertical: metrics().paddingVertical,
            paddingRight:
              props.allowClear && formCtx.hasFeedback() && formCtx.status() !== ""
                ? 44
                : props.allowClear || (formCtx.hasFeedback() && formCtx.status() !== "")
                  ? 28
                  : metrics().paddingHorizontal,
            minHeight: computedHeight(),
            height: computedHeight(),
            transitionProperty: "colors",
            transitionDuration: motionDuration(token(), 300),
          },
          getFieldBoxStyle(
            effectiveVariant(),
            effectiveStatus(),
            focused(),
            hovered(),
            effectiveDisabled(),
            metrics().borderRadius,
            token(),
          ),
        )}
      >
        <BaseInput
          ref={(n) => {
            areaRef = n;
            formCtx.registerInputRef?.(n);
            if (typeof props.ref === "function") props.ref(n);
          }}
          class={sem().classes.textarea}
          multiline
          value={val()}
          placeholder={props.placeholder}
          disabled={effectiveDisabled()}
          readonly={effectiveReadonly()}
          maxLength={props.count?.exceedFormatter ? undefined : effectiveMaxLength()}
          autoFocus={props.autoFocus}
          submitBehavior="newline"
          onChange={(e) => emitChange(e.value)}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              props.onPressEnter?.({ value: val(), text: val() });
            }
          }}
          onSubmit={(e) => props.onPressEnter?.({ value: e.text, text: e.text })}
          onFocus={() => {
            focused.set(true);
            props.onFocus?.();
          }}
          onBlur={() => {
            focused.set(false);
            props.onBlur?.();
            formCtx.onFieldBlur?.();
          }}
          onContentSizeChange={(e) => {
            measuredHeight.set(e.size.height);
            props.onResize?.({ width: e.size.width, height: e.size.height });
          }}
          style={mergeStyles<InputStyle>(
            {
              flex: 1,
              width: "100%",
              borderWidth: 0,
              paddingVertical: 0,
              paddingHorizontal: 0,
              backgroundColor: "transparent",
              fontSize: metrics().fontSize,
              lineHeight: metrics().lineHeight,
              color: effectiveDisabled() ? token().colorTextDisabled : token().colorText,
              placeholderColor: token().colorTextPlaceholder,
              caretColor: effectiveStatus() === "error" ? token().colorError : token().colorPrimary,
            },
            sem().styles.textarea,
          )}
        />
        <If when={Boolean(props.allowClear) && !effectiveDisabled() && !effectiveReadonly() && val().length > 0}>
          <View
            accessibilityLabel="Clear"
            role="button"
            onMouseEnter={() => clearHovered.set(true)}
            onMouseLeave={() => clearHovered.set(false)}
            onPress={() => {
              emitChange("");
              props.onClear?.();
              areaRef?.focus();
            }}
            style={{
              position: "absolute",
              top: 8,
              right: formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon) ? 28 : 11,
              cursor: "pointer",
            }}
          >
            {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
              ? renderTintedNode(props.allowClear.clearIcon, () => (clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary), { fontSize: 12, color: clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary })
              : <CloseCircleFilled size={12} color={clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary} />}
          </View>
        </If>
        <If when={formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)}>
          <View
            style={{
              position: "absolute",
              top: metrics().paddingVertical + 2,
              right: 8,
              pointerEvents: "none",
            }}
          >
            {() => formCtx.feedbackIcon!()}
          </View>
        </If>
      </View>

      <If when={showCountNode()}>
        <View style={{ alignItems: "flex-end", marginTop: 4 }}>
          {(() => {
            const t = token();
            const max = effectiveMaxLength();
            const showProp = props.count?.show ?? props.showCount;
            if (typeof showProp === "function") {
              return renderNode(
                showProp({ value: val(), count: countLength(), maxLength: max }),
                mergeStyles({ fontSize: t.fontSizeSM, color: countExceeded() ? t.colorError : t.colorTextDescription }, sem().styles.count),
              );
            }
            const label = max !== undefined ? `${countLength()} / ${max}` : String(countLength());
            return (
              <Text
                class={sem().classes.count}
                style={mergeStyles(
                  {
                    fontSize: t.fontSizeSM,
                    color: countExceeded() ? t.colorError : t.colorTextDescription,
                    fontVariant: ["tabular-nums"],
                  },
                  sem().styles.count,
                )}
              >
                {label}
              </Text>
            );
          })()}
        </View>
      </If>
    </View>
  );
}

// ---------------------------------------------------------------------------
// InputPassword
// ---------------------------------------------------------------------------

export function InputPassword(props: InputPasswordProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const [innerVisible, setInnerVisible] = useMergedState<boolean>(false, {
    value: () => {
      if (props.iconVisible !== undefined) return props.iconVisible;
      if (typeof props.visibilityToggle === "object") return props.visibilityToggle.visible;
      return undefined;
    },
    onChange: (next) => {
      if (typeof props.visibilityToggle === "object") {
        props.visibilityToggle.onVisibleChange?.(next);
      }
    },
  });

  const canToggle = () => props.visibilityToggle !== false;
  const toggleAction = () => props.action ?? "click";
  const isDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());

  const toggleSuffix = () => {
    if (!canToggle()) return props.suffix;
    const icon = props.iconRender
      ? props.iconRender({ visible: innerVisible() })
      : innerVisible()
        ? <Eye size={14} color={isDisabled() ? token().colorTextDisabled : token().colorIcon} />
        : <EyeInvisible size={14} color={isDisabled() ? token().colorTextDisabled : token().colorIcon} />;
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {props.suffix !== undefined ? renderNode(props.suffix) : null}
        <View
          role="button"
          focusable={!isDisabled()}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineOffset: 1,
            outlineColor: token().colorPrimaryBorder,
            outlineStyle: "solid",
          }}
          accessibilityLabel={innerVisible() ? "Hide password" : "Show password"}
          accessibilityState={{ disabled: isDisabled() }}
          onPress={
            !isDisabled() && toggleAction() === "click"
              ? () => setInnerVisible(!innerVisible())
              : undefined
          }
          onMouseEnter={!isDisabled() && toggleAction() === "hover" ? () => setInnerVisible(true) : undefined}
          onMouseLeave={!isDisabled() && toggleAction() === "hover" ? () => setInnerVisible(false) : undefined}
          style={{ cursor: isDisabled() ? "not-allowed" : "pointer", alignItems: "center", justifyContent: "center" }}
        >
          {renderTintedNode(icon, () => (isDisabled() ? token().colorTextDisabled : token().colorIcon))}
        </View>
      </View>
    );
  };

  return (
    <InputComponent
      value={props.value}
      defaultValue={props.defaultValue}
      placeholder={props.placeholder}
      size={props.size}
      variant={props.variant}
      bordered={props.bordered}
      status={props.status}
      disabled={props.disabled}
      readonly={props.readonly}
      readOnly={props.readOnly}
      allowClear={props.allowClear}
      prefix={props.prefix}
      suffix={toggleSuffix()}
      addonBefore={props.addonBefore}
      addonAfter={props.addonAfter}
      showCount={props.showCount}
      maxLength={props.maxLength}
      maxlength={props.maxlength}
      count={props.count}
      autoFocus={props.autoFocus}
      autoComplete={props.autoComplete ?? "current-password"}
      returnKeyType={props.returnKeyType}
      selectTextOnFocus={props.selectTextOnFocus}
      masked={!innerVisible()}
      class={props.class}
      rootClass={props.rootClass}
      style={props.style}
      classes={props.classes}
      styles={props.styles}
      ref={props.ref}
      onChange={props.onChange}
      onInput={props.onInput}
      onPressEnter={props.onPressEnter}
      onSubmit={props.onSubmit}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      onClear={props.onClear}
      onKeyPress={props.onKeyPress}
      onCompositionChange={props.onCompositionChange}
    />
  );
}

// ---------------------------------------------------------------------------
// InputSearch
// ---------------------------------------------------------------------------

export function InputSearch(props: InputSearchProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const compact = SpaceCompactContext();
  const compactId = genUid("input-search");
  const ownsOuterBorder = Boolean(props.enterButton);
  if (ownsOuterBorder && compact?.register) {
    const unregister = compact.register(compactId);
    cleanup(unregister);
  }
  const compactPos = computed<SpaceCompactPosition | null>(() => {
    if (!ownsOuterBorder || !compact) return null;
    if (compact.getPosition) return compact.getPosition(compactId);
    return {
      index: compact.isFirstItem() ? 0 : 1,
      total: compact.isFirstItem() && compact.isLastItem() ? 1 : 2,
      isFirst: compact.isFirstItem(),
      isLast: compact.isLastItem(),
    };
  });
  const btnHover = signal(false);
  const searchWave = useWave();
  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<string>("", {
    value: () => {
      if (props.value !== undefined) return stringValue(props.value);
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined || fv === null ? "" : stringValue(fv as string | number);
      }
      return undefined;
    },
    defaultValue: () => stringValue(props.defaultValue) ?? "",
  });

  const effectiveSize = () => normalizeSize(props.size ?? (ownsOuterBorder ? compact?.compactSize() : undefined) ?? cfg.componentSize());
  const effectiveVariant = () => resolveControlVariant(props.variant, props.bordered, cfg.variant());
  const effectiveDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const metrics = computed(() => getSizeMetrics(effectiveSize(), token()));
  const hasButton = () => Boolean(props.enterButton);
  const compactBorderWidth = () =>
    effectiveVariant() === "borderless" || effectiveVariant() === "underlined" ? 0 : token().lineWidth;
  const compactOverlapStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    if (!p) return undefined;
    const bw = compactBorderWidth();
    if (compact?.compactDirection() === "vertical") {
      return { marginTop: p.isFirst ? 0 : -bw };
    }
    return cfg.direction() === "rtl"
      ? { marginRight: p.isFirst ? 0 : -bw }
      : { marginLeft: p.isFirst ? 0 : -bw };
  };
  const inputCompactRadiusStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    if (!p) return undefined;
    const r = metrics().borderRadius;
    if (compact?.compactDirection() === "vertical") {
      return {
        borderTopLeftRadius: p.isFirst ? r : 0,
        borderBottomLeftRadius: p.isLast ? r : 0,
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0,
      };
    }
    return {
      borderTopLeftRadius: p.isFirst ? r : 0,
      borderBottomLeftRadius: p.isFirst ? r : 0,
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
    };
  };
  const buttonCompactRadiusStyle = (): ViewStyle => {
    const p = compactPos();
    const r = metrics().borderRadius;
    if (!p) {
      return {
        borderTopRightRadius: r,
        borderBottomRightRadius: r,
      };
    }
    if (compact?.compactDirection() === "vertical") {
      return {
        borderTopRightRadius: p.isFirst ? r : 0,
        borderBottomRightRadius: p.isLast ? r : 0,
      };
    }
    return {
      borderTopRightRadius: p.isLast ? r : 0,
      borderBottomRightRadius: p.isLast ? r : 0,
    };
  };

  const triggerSearch = (source: "clear" | "input" = "input", override?: string) => {
    if (effectiveDisabled() || props.loading) return;
    props.onSearch?.(override ?? val(), { source });
  };

  const buttonContent = (): JSX.Element => {
    const t = token();
    const fg = effectiveDisabled() ? t.colorTextDisabled : t.colorTextLightSolid;
    if (props.enterButton === true) {
      if (props.loading) return <Loading spin size={14} color={fg} />;
      return props.searchIcon
        ? renderNode(props.searchIcon, { color: fg, fontSize: metrics().fontSize })
        : <Search size={14} color={fg} />;
    }
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <If when={Boolean(props.loading)}>
          <Loading spin size={14} color={fg} />
        </If>
        {renderNode(props.enterButton, {
          color: fg,
          fontSize: metrics().fontSize,
          fontWeight: 500,
        })}
      </View>
    );
  };

  const inlineSuffix = () => {
    if (hasButton()) return props.suffix;
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {props.suffix !== undefined ? renderNode(props.suffix) : null}
        <View
          role="button"
          accessibilityLabel="Search"
          onPress={() => triggerSearch("input")}
          style={{ cursor: effectiveDisabled() ? "not-allowed" : "pointer", alignItems: "center", justifyContent: "center" }}
        >
          {props.loading
            ? <Loading spin size={14} color={token().colorPrimary} />
            : props.searchIcon
              ? renderTintedNode(props.searchIcon, () => (effectiveDisabled() ? token().colorTextDisabled : token().colorIcon), { color: effectiveDisabled() ? token().colorTextDisabled : token().colorIcon })
              : <Search size={14} color={effectiveDisabled() ? token().colorTextDisabled : token().colorIcon} />}
        </View>
      </View>
    );
  };

  const inputEl = (
    <InputComponent
      value={props.value}
      defaultValue={props.defaultValue}
      placeholder={props.placeholder}
      size={props.size ?? (ownsOuterBorder ? compact?.compactSize() : undefined)}
      variant={props.variant}
      bordered={props.bordered}
      status={props.status}
      disabled={props.disabled}
      readonly={props.readonly}
      readOnly={props.readOnly}
      allowClear={props.allowClear}
      prefix={props.prefix}
      suffix={inlineSuffix()}
      addonBefore={props.addonBefore}
      addonAfter={hasButton() ? undefined : props.addonAfter}
      showCount={props.showCount}
      maxLength={props.maxLength}
      maxlength={props.maxlength}
      count={props.count}
      autoFocus={props.autoFocus}
      returnKeyType="search"
      class={!hasButton() ? props.class : undefined}
      rootClass={!hasButton() ? props.rootClass : undefined}
      style={mergeStyles(
        hasButton() ? { flex: 1 } : props.style,
      )}
      classes={props.classes}
      styles={hasButton() ? { ...(typeof props.styles === "object" ? props.styles : {}), root: mergeStyles(typeof props.styles === "object" ? props.styles?.root : undefined, { borderTopRightRadius: 0, borderBottomRightRadius: 0 }, inputCompactRadiusStyle()) } : props.styles}
      ref={props.ref}
      onChange={(e) => {
        setVal(e.value);
        props.onChange?.(e);
      }}
      onInput={props.onInput}
      onPressEnter={(e) => {
        props.onPressEnter?.(e);
        triggerSearch("input", e.value);
      }}
      onSubmit={props.onSubmit}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      onClear={() => {
        setVal("");
        props.onClear?.();
        triggerSearch("clear", "");
      }}
    />
  );

  return (
    <If when={hasButton()} else={inputEl}>
      <View
        class={props.class ?? props.rootClass}
        style={mergeStyles({ flexDirection: "row", alignItems: "stretch", width: "100%" }, compactOverlapStyle(), props.style)}
      >
        <SpaceCompactContext.Provider value={null}>
          {inputEl}
        </SpaceCompactContext.Provider>
        <View
          role="button"
          focusable={!effectiveDisabled()}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineOffset: 1,
            outlineColor: token().colorPrimaryBorder,
            outlineStyle: "solid",
          }}
          accessibilityLabel="Search"
          accessibilityState={{ disabled: effectiveDisabled() }}
          onMouseEnter={() => { if (!effectiveDisabled()) btnHover.set(true); }}
          onMouseLeave={() => btnHover.set(false)}
          onPress={() => {
            if (!effectiveDisabled() && !props.loading) searchWave.trigger(token().colorPrimary);
            triggerSearch("input");
          }}
          style={mergeStyles(
            {
              position: "relative",
              width: props.enterButton === true ? metrics().height : undefined,
              height: metrics().height,
              paddingHorizontal: props.enterButton === true ? 0 : 15,
              backgroundColor: effectiveDisabled()
                ? token().colorBgContainerDisabled
                : btnHover()
                  ? token().colorPrimaryHover
                  : token().colorPrimary,
              borderWidth: effectiveDisabled() ? token().lineWidth : 0,
              borderColor: effectiveDisabled() ? token().colorBorderDisabled : "transparent",
              alignItems: "center",
              justifyContent: "center",
              cursor: effectiveDisabled() ? "not-allowed" : "pointer",
              flexShrink: 0,
              opacity: props.loading ? 0.85 : 1,
              transitionProperty: "background-color, border-color, color",
              transitionDuration: motionDuration(token(), 200),
            },
            buttonCompactRadiusStyle(),
          )}
        >
          {buttonContent()}
          {searchWave.view({
            borderRadii: [
              0,
              buttonCompactRadiusStyle().borderTopRightRadius ?? metrics().borderRadius,
              buttonCompactRadiusStyle().borderBottomRightRadius ?? metrics().borderRadius,
              0,
            ],
          })}
        </View>
      </View>
    </If>
  );
}

// ---------------------------------------------------------------------------
// InputOTP
// ---------------------------------------------------------------------------

export function InputOTP(props: InputOTPProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const focusedIdx = signal(-1);
  const refs: Array<InputRef | null> = [];

  const len = () => Math.max(1, props.length ?? 6);
  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<string>("", {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined || fv === null ? "" : stringValue(fv as string | number);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue ?? "",
    onChange: (next) => {
      props.onChange?.(next);
      formCtx.onFieldChange?.(next);
    },
  });

  const effectiveSize = () => normalizeSize(props.size ?? cfg.componentSize());
  const effectiveVariant = () => resolveControlVariant(props.variant, undefined, cfg.variant());
  const effectiveStatus = () => resolveControlStatus(props.status, formCtx.status());
  const effectiveDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const metrics = computed(() => getSizeMetrics(effectiveSize(), token()));
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const cellWidth = () => (effectiveSize() === "small" ? 28 : effectiveSize() === "large" ? 44 : 36);
  const indices = computed(() => Array.from({ length: len() }, (_, i) => i));
  const hoveredIdx = signal(-1);
  const isControlledOtp = () => props.value !== undefined || isFormBound();

  const slotState = signal<string[]>(Array.from({ length: len() }, (_, i) => val()[i] ?? ""));

  effect(() => {
    const raw = val();
    const n = len();
    const curJoined = slotState().join("");
    if (raw !== curJoined || slotState().length !== n) {
      slotState.set(Array.from({ length: n }, (_, i) => raw[i] ?? ""));
    }
  });

  const cellsArray = (): string[] => {
    const cur = slotState();
    return cur.length === len() ? cur : Array.from({ length: len() }, (_, i) => cur[i] ?? "");
  };

  const commitCells = (nextCells: string[]) => {
    const trimmed = nextCells.slice(0, len());
    slotState.set(trimmed);
    const joined = trimmed.join("");
    props.onInput?.(trimmed);
    setVal(joined);
  };

  const handleCellChange = (idx: number, raw: string) => {
    if (effectiveDisabled()) return;
    const next = cellsArray().slice();
    const prevCh = next[idx] ?? "";
    let inputStr = raw;
    if (typeof props.mask === "string" && props.mask.length > 0 && prevCh) {
      if (inputStr.startsWith(props.mask) && inputStr.length === props.mask.length + 1) {
        inputStr = inputStr.slice(props.mask.length);
      } else if (inputStr.endsWith(props.mask) && inputStr.length === props.mask.length + 1) {
        inputStr = inputStr.slice(0, inputStr.length - props.mask.length);
      }
    }
    const formatted = props.formatter ? props.formatter(inputStr) : inputStr;
    if (!formatted) {
      next[idx] = "";
      commitCells(next);
      return;
    }
    const chars = Array.from(formatted);
    if (chars.length === 2 && prevCh) {
      const replacement = chars[0] === prevCh ? chars[1]! : chars[1] === prevCh ? chars[0]! : chars[1]!;
      next[idx] = replacement;
      commitCells(next);
      if (idx + 1 < len()) refs[idx + 1]?.focus();
      return;
    }
    if (chars.length > 1) {
      // Distribute paste across cells starting at idx
      for (let i = 0; i < chars.length && idx + i < len(); i += 1) {
        next[idx + i] = chars[i]!;
      }
      commitCells(next);
      const targetIdx = Math.min(len() - 1, idx + chars.length);
      refs[targetIdx]?.focus();
      return;
    }
    next[idx] = chars[0]!;
    commitCells(next);
    if (idx + 1 < len()) {
      refs[idx + 1]?.focus();
    }
  };

  return (
    <View
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          gap: effectiveSize() === "small" ? 4 : 8,
        },
        props.style,
        sem().styles.root,
      )}
    >
      <Each of={indices()} key="index">
        {(idxAcc) => {
          const idx = () => idxAcc();
          const ch = () => cellsArray()[idx()] ?? "";
          const display = () => {
            const c = ch();
            if (!c) return "";
            if (typeof props.mask === "string") return props.mask;
            return c;
          };
          const useMasked = () => props.mask === true;
          const sepNode = () => {
            if (idx() >= len() - 1 || props.separator === undefined) return null;
            return typeof props.separator === "function" ? props.separator(idx()) : props.separator;
          };
          return (
            <View style={{ flexDirection: "row", alignItems: "center", gap: effectiveSize() === "small" ? 4 : 8 }}>
              <View
                onMouseEnter={() => hoveredIdx.set(idx())}
                onMouseLeave={() => { if (hoveredIdx() === idx()) hoveredIdx.set(-1); }}
                style={mergeStyles(
                  {
                    width: cellWidth(),
                    height: metrics().height,
                    alignItems: "center",
                    justifyContent: "center",
                    transitionProperty: "colors",
                    transitionDuration: motionDuration(token(), 200),
                  },
                  getFieldBoxStyle(
                    effectiveVariant(),
                    effectiveStatus(),
                    focusedIdx() === idx(),
                    hoveredIdx() === idx(),
                    effectiveDisabled(),
                    metrics().borderRadius,
                    token(),
                  ),
                )}
              >
                <BaseInput
                  ref={(n) => { refs[idx()] = n; }}
                  class={sem().classes.input}
                  value={display()}
                  disabled={effectiveDisabled()}
                  masked={useMasked()}
                  selectTextOnFocus
                  pasteBehavior="report"
                  autoFocus={props.autoFocus && idx() === 0}
                  onChange={(e) => handleCellChange(idx(), e.value)}
                  onPaste={(e) => handleCellChange(idx(), e.text)}
                  onKeyPress={(e) => {
                    if (e.key === "Backspace" && !ch() && idx() > 0) {
                      const next = cellsArray().slice();
                      next[idx() - 1] = "";
                      commitCells(next);
                      refs[idx() - 1]?.focus();
                    } else if (e.key === "ArrowLeft") {
                      const nextIdx = cfg.direction() === "rtl" ? idx() + 1 : idx() - 1;
                      if (nextIdx >= 0 && nextIdx < len()) refs[nextIdx]?.focus();
                    } else if (e.key === "ArrowRight") {
                      const nextIdx = cfg.direction() === "rtl" ? idx() - 1 : idx() + 1;
                      if (nextIdx >= 0 && nextIdx < len()) refs[nextIdx]?.focus();
                    }
                  }}
                  onFocus={() => {
                    focusedIdx.set(idx());
                    props.onFocus?.(idx());
                  }}
                  onBlur={() => {
                    if (focusedIdx() === idx()) focusedIdx.set(-1);
                    formCtx.onFieldBlur?.();
                  }}
                  style={mergeStyles<InputStyle>(
                    {
                      width: "100%",
                      height: "100%",
                      borderWidth: 0,
                      paddingHorizontal: 0,
                      paddingVertical: 0,
                      backgroundColor: "transparent",
                      textAlign: "center",
                      fontSize: metrics().fontSize,
                      color: effectiveDisabled() ? token().colorTextDisabled : token().colorText,
                      caretColor: effectiveStatus() === "error" ? token().colorError : token().colorPrimary,
                    },
                    sem().styles.input,
                  )}
                />
              </View>
              <If when={sepNode() !== null}>
                <View class={sem().classes.separator} style={sem().styles.separator}>
                  {renderNode(sepNode(), { color: token().colorTextDescription, fontSize: metrics().fontSize })}
                </View>
              </If>
            </View>
          );
        }}
      </Each>
    </View>
  );
}

// ---------------------------------------------------------------------------
// InputGroup
// ---------------------------------------------------------------------------

export function InputGroup(props: InputGroupProps): JSX.Element {
  return (
    <View
      class={props.class ?? props.rootClass}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          width: "100%",
          gap: props.compact ? 0 : 8,
        },
        props.style,
      )}
    >
      {props.children}
    </View>
  );
}

export const Input = Object.assign(InputComponent, {
  TextArea,
  Password: InputPassword,
  Search: InputSearch,
  OTP: InputOTP,
  Group: InputGroup,
});

export type { InputRef };
export default Input;
