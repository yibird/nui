import { Animated, cleanup, computed, context, createAnimatedValue, effect, keymap, signal, View } from "nsh";
import type { JSX, ViewRef, ViewStyle } from "nsh";
import { EASE_OUT_BACK } from "../_constant/motion";
import { useMergedState } from "../_hooks";
import { motionDuration, useWave } from "../_internal";
import { renderTintedNode } from "../_icons";
import { genUid } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { useToken } from "../../theme";
import type { RadioGroupButtonStyle, RadioGroupOptionType, RadioOptionType, RadioGroupContextValue, RadioProps, RadioButtonProps, RadioGroupProps } from "./types";

export type { RadioGroupButtonStyle, RadioGroupOptionType, RadioOptionType, RadioChangeEvent, RadioGroupContextValue, RadioSemanticName, RadioProps, RadioButtonProps, RadioGroupSemanticName, RadioGroupProps } from "./types";

export const RadioGroupContext = context<RadioGroupContextValue | null>(null);

function RadioInnerDot(props: { color: string; motion: boolean }): JSX.Element {
  const sc = createAnimatedValue(props.motion ? 0 : 1);
  if (props.motion) {
    const anim = Animated.timing(sc, { toValue: 1, duration: 160, easing: EASE_OUT_BACK });
    anim.start();
    cleanup(() => anim.stop());
  }
  return (
    <View
      style={{
        width: 6,
        height: 6,
        borderRadius: 999,
        backgroundColor: props.color,
        transform: [{ scale: sc }],
      }}
    />
  );
}

function RadioComponent(props: RadioProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const groupCtx = RadioGroupContext();
  const hovered = signal(false);
  const focused = signal(false);
  const wave = useWave();
  let radioRef: ViewRef | null = null;
  let didAutoFocus = false;
  let unbindFocusKeys: (() => void) | null = null;
  const clearFocusKeys = () => {
    unbindFocusKeys?.();
    unbindFocusKeys = null;
  };
  cleanup(clearFocusKeys);
  const effectiveOptionType = (): RadioGroupOptionType => props.optionType ?? groupCtx?.optionType() ?? "default";
  const optId = genUid("radio-opt");
  if (groupCtx?.registerOption && effectiveOptionType() !== "button") {
    cleanup(groupCtx.registerOption(optId, () => props.value, () => Boolean(props.disabled)));
  }

  const isFormBound = () => !groupCtx && formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [innerChecked, setInnerChecked] = useMergedState<boolean>(false, {
    value: () => {
      if (props.checked !== undefined) return props.checked;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        if (fv === undefined) return false;
        return props.value !== undefined ? fv === props.value : Boolean(fv);
      }
      return undefined;
    },
    defaultValue: () => props.defaultChecked ?? false,
  });

  const isChecked = () => (groupCtx ? groupCtx.value() === props.value : innerChecked());
  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.disabled() ?? cfg.componentDisabled());
  effect(() => {
    if (props.autoFocus && effectiveOptionType() !== "button" && !isDisabled() && !didAutoFocus) {
      didAutoFocus = true;
      queueMicrotask(() => radioRef?.focus());
    }
  });
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const circleSize = () => token().controlInteractiveSize || 16;

  const handlePress = () => {
    if (isDisabled()) return;
    props.onClick?.();
    if (isChecked()) return;
    wave.trigger(token().colorPrimary);
    if (groupCtx) {
      groupCtx.select(props.value);
    } else {
      if (!isFormBound()) setInnerChecked(true);
      formCtx.onFieldChange?.(props.value ?? true);
    }
    props.onChange?.({
      target: { checked: true, value: props.value, name: props.name ?? groupCtx?.name() },
      checked: true,
      value: props.value,
    });
  };

  return (
    <If
      when={effectiveOptionType() === "button"}
      else={
        <View
          ref={(node) => { radioRef = node; }}
          role="radio"
          class={cx(props.class ?? props.rootClass, sem().classes.root)}
          accessibilityState={{ checked: isChecked(), disabled: isDisabled() }}
          focusable={!isDisabled()}
          onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
          onMouseLeave={() => hovered.set(false)}
          onFocus={() => {
            focused.set(true);
            clearFocusKeys();
            if (!isDisabled() && groupCtx?.onArrowKey) {
              unbindFocusKeys = keymap.bind(
                {
                  left: () => groupCtx.onArrowKey?.("ArrowLeft"),
                  right: () => groupCtx.onArrowKey?.("ArrowRight"),
                  up: () => groupCtx.onArrowKey?.("ArrowUp"),
                  down: () => groupCtx.onArrowKey?.("ArrowDown"),
                },
                { forFocus: true },
              );
            }
            props.onFocus?.();
          }}
          onBlur={() => {
            clearFocusKeys();
            focused.set(false);
            props.onBlur?.();
            formCtx.onFieldBlur?.();
          }}
          onPress={handlePress}
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              cursor: isDisabled() ? "not-allowed" : "pointer",
              userSelect: "none",
            },
            props.style,
            sem().styles.root,
          )}
        >
          <View
            class={sem().classes.icon}
            style={mergeStyles(
              {
                position: "relative",
                width: circleSize(),
                height: circleSize(),
                borderRadius: circleSize() / 2,
                borderWidth: token().lineWidth,
                borderColor: isDisabled()
                  ? token().colorBorderDisabled
                  : isChecked() || hovered()
                    ? hovered() && isChecked()
                      ? token().colorPrimaryHover
                      : token().colorPrimary
                    : token().colorBorder,
                backgroundColor: isDisabled()
                  ? token().colorBgContainerDisabled
                  : isChecked()
                    ? hovered()
                      ? token().colorPrimaryHover
                      : token().colorPrimary
                    : token().colorBgContainer,
                boxShadow: focused() && !isDisabled() && token().focusOutline ? `0 0 0 ${token().controlOutlineWidth}px ${token().controlOutline}` : undefined,
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transitionProperty: "background-color, border-color",
                transitionDuration: motionDuration(token(), 200),
              },
              sem().styles.icon,
            )}
          >
            <If when={isChecked()}>
              <RadioInnerDot
                color={isDisabled() ? token().colorTextDisabled : token().colorWhite}
                motion={token().motion !== false}
              />
            </If>
            {wave.view({ borderRadius: circleSize() / 2, borderWidth: token().lineWidth })}
          </View>

          <If when={props.children !== undefined}>
            <View class={sem().classes.label} style={{ flexShrink: 1 }}>
              {renderTintedNode(
                props.children,
                () => (isDisabled() ? token().colorTextDisabled : token().colorText),
                mergeStyles(
                  {
                    fontSize: token().fontSize,
                    color: isDisabled() ? token().colorTextDisabled : token().colorText,
                    lineHeight: Math.round(token().fontSize * token().lineHeight),
                  },
                  sem().styles.label,
                ),
              )}
            </View>
          </If>
        </View>
      }
    >
      <RadioButton
        value={props.value}
        checked={props.checked}
        defaultChecked={props.defaultChecked}
        autoFocus={props.autoFocus}
        disabled={props.disabled}
        name={props.name}
        class={props.class ?? props.rootClass}
        style={props.style}
        onChange={props.onChange}
        onClick={props.onClick}
        onFocus={props.onFocus}
        onBlur={props.onBlur}
      >
        {props.children}
      </RadioButton>
    </If>
  );
}

// ---------------------------------------------------------------------------
// RadioButton
// ---------------------------------------------------------------------------

export function RadioButton(props: RadioButtonProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const groupCtx = RadioGroupContext();
  const hovered = signal(false);
  const focused = signal(false);
  const wave = useWave();
  let btnRef: ViewRef | null = null;
  let didAutoFocus = false;
  let unbindFocusKeys: (() => void) | null = null;
  const clearFocusKeys = () => {
    unbindFocusKeys?.();
    unbindFocusKeys = null;
  };
  cleanup(clearFocusKeys);
  const optId = genUid("radio-opt");
  if (groupCtx?.registerOption) {
    cleanup(groupCtx.registerOption(optId, () => props.value, () => Boolean(props.disabled)));
  }
  const btnId = genUid("radio-btn");

  if (groupCtx) {
    const unregister = groupCtx.registerButton(btnId);
    cleanup(unregister);
  }

  const pos = () => groupCtx?.getButtonPos(btnId) ?? null;
  const isFirst = () => props._isFirst ?? pos()?.isFirst;
  const isLast = () => props._isLast ?? pos()?.isLast;

  const isFormBound = () => !groupCtx && formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [innerChecked, setInnerChecked] = useMergedState<boolean>(false, {
    value: () => {
      if (props.checked !== undefined) return props.checked;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        if (fv === undefined) return false;
        return props.value !== undefined ? fv === props.value : Boolean(fv);
      }
      return undefined;
    },
    defaultValue: () => props.defaultChecked ?? false,
  });

  const isChecked = () => (groupCtx ? groupCtx.value() === props.value : innerChecked());
  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.disabled() ?? cfg.componentDisabled());
  effect(() => {
    if (props.autoFocus && !isDisabled() && !didAutoFocus) {
      didAutoFocus = true;
      queueMicrotask(() => btnRef?.focus());
    }
  });
  const btnStyle = (): RadioGroupButtonStyle => groupCtx?.buttonStyle() ?? "outline";
  const size = () => groupCtx?.size() ?? normalizeSize(cfg.componentSize());
  const isBlock = () => Boolean(groupCtx?.block());
  const isVertical = () => Boolean(groupCtx?.vertical());

  const metrics = () => {
    const t = token();
    const s = size();
    if (s === "small") return { height: t.controlHeightSM, paddingH: 7, fontSize: t.fontSize, radius: t.borderRadiusSM };
    if (s === "large") return { height: t.controlHeightLG, paddingH: 15, fontSize: t.fontSizeLG, radius: t.borderRadiusLG };
    return { height: t.controlHeight, paddingH: 15, fontSize: t.fontSize, radius: t.borderRadius };
  };

  const visual = (): { bg: string; border: string; text: string } => {
    const t = token();
    if (isDisabled()) {
      return {
        bg: isChecked() ? t.controlItemBgActiveDisabled : t.colorBgContainerDisabled,
        border: t.colorBorderDisabled,
        text: t.colorTextDisabled,
      };
    }
    if (isChecked()) {
      if (btnStyle() === "solid") {
        return {
          bg: hovered() ? t.colorPrimaryHover : t.colorPrimary,
          border: hovered() ? t.colorPrimaryHover : t.colorPrimary,
          text: t.colorTextLightSolid,
        };
      }
      return {
        bg: t.colorBgContainer,
        border: hovered() ? t.colorPrimaryHover : t.colorPrimary,
        text: hovered() ? t.colorPrimaryHover : t.colorPrimary,
      };
    }
    return {
      bg: t.colorBgContainer,
      border: t.colorBorder,
      text: hovered() ? t.colorPrimaryHover : t.colorText,
    };
  };

  const handlePress = () => {
    if (isDisabled()) return;
    props.onClick?.();
    if (isChecked()) return;
    wave.trigger(token().colorPrimary);
    if (groupCtx) {
      groupCtx.select(props.value);
    } else {
      if (!isFormBound()) setInnerChecked(true);
      formCtx.onFieldChange?.(props.value ?? true);
    }
    props.onChange?.({
      target: { checked: true, value: props.value, name: props.name ?? groupCtx?.name() },
      checked: true,
      value: props.value,
    });
  };

  const radiusStyle = (): ViewStyle => {
    const r = metrics().radius;
    const first = isFirst();
    const last = isLast();
    if (first === undefined && last === undefined) {
      return { borderRadius: r };
    }
    if (isVertical()) {
      return {
        borderTopLeftRadius: first ? r : 0,
        borderTopRightRadius: first ? r : 0,
        borderBottomLeftRadius: last ? r : 0,
        borderBottomRightRadius: last ? r : 0,
      };
    }
    const startIsLeft = cfg.direction() !== "rtl";
    return {
      borderTopLeftRadius: (startIsLeft ? first : last) ? r : 0,
      borderBottomLeftRadius: (startIsLeft ? first : last) ? r : 0,
      borderTopRightRadius: (startIsLeft ? last : first) ? r : 0,
      borderBottomRightRadius: (startIsLeft ? last : first) ? r : 0,
    };
  };

  return (
    <View
      ref={(node) => { btnRef = node; }}
      role="radio"
      class={props.class ?? props.rootClass}
      accessibilityState={{ checked: isChecked(), disabled: isDisabled() }}
      focusable={!isDisabled()}
      onFocus={() => {
        focused.set(true);
        clearFocusKeys();
        if (!isDisabled() && groupCtx?.onArrowKey) {
          unbindFocusKeys = keymap.bind(
            {
              left: () => groupCtx.onArrowKey?.("ArrowLeft"),
              right: () => groupCtx.onArrowKey?.("ArrowRight"),
              up: () => groupCtx.onArrowKey?.("ArrowUp"),
              down: () => groupCtx.onArrowKey?.("ArrowDown"),
            },
            { forFocus: true },
          );
        }
        props.onFocus?.();
      }}
      onBlur={() => {
        clearFocusKeys();
        focused.set(false);
        props.onBlur?.();
        formCtx.onFieldBlur?.();
      }}
      onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      onPress={handlePress}
      style={mergeStyles(
        {
          position: "relative",
          height: metrics().height,
          paddingHorizontal: metrics().paddingH,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: visual().bg,
          borderWidth: token().lineWidth,
          borderColor: visual().border,
          boxShadow: focused() && !isDisabled() && token().focusOutline ? `0 0 0 ${token().controlOutlineWidth}px ${token().controlOutline}` : undefined,
          ...(cfg.direction() === "rtl"
            ? { marginRight: !isVertical() && isFirst() === false ? -token().lineWidth : 0 }
            : { marginLeft: !isVertical() && isFirst() === false ? -token().lineWidth : 0 }),
          marginTop: isVertical() && isFirst() === false ? -token().lineWidth : 0,
          zIndex: isChecked() || focused() ? 1 : 0,
          flex: isBlock() && !isVertical() ? 1 : undefined,
          cursor: isDisabled() ? "not-allowed" : "pointer",
          transitionProperty: "background-color, border-color",
          transitionDuration: motionDuration(token(), 200),
        },
        radiusStyle(),
        props.style,
      )}
    >
      {renderTintedNode(props.children, () => visual().text, { fontSize: metrics().fontSize, color: visual().text })}
      {wave.view({
        borderWidth: token().lineWidth,
        borderRadii: (() => {
          const rs = radiusStyle();
          if (rs.borderRadius !== undefined) {
            const rv = Number(rs.borderRadius);
            return [rv, rv, rv, rv] as [number, number, number, number];
          }
          return [
            Number(rs.borderTopLeftRadius ?? 0),
            Number(rs.borderTopRightRadius ?? 0),
            Number(rs.borderBottomRightRadius ?? 0),
            Number(rs.borderBottomLeftRadius ?? 0),
          ] as [number, number, number, number];
        })(),
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------
// RadioGroup
// ---------------------------------------------------------------------------

export function RadioGroup(props: RadioGroupProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<unknown>(undefined, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) return formCtx.value?.();
      return undefined;
    },
    defaultValue: () => props.defaultValue,
    onChange: (next) => {
      props.onChange?.(next);
      formCtx.onFieldChange?.(next);
    },
  });

  const isVertical = () => Boolean(props.vertical || props.orientation === "vertical");
  const effOptionType = (): RadioGroupOptionType => props.optionType ?? "default";
  const effButtonStyle = (): RadioGroupButtonStyle => props.buttonStyle ?? "outline";
  const effSize = () => normalizeSize(props.size ?? cfg.componentSize());
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const buttonIds = signal<string[]>([]);
  const registeredOpts = signal<Array<{ id: string; getValue: () => unknown; getDisabled: () => boolean }>>([]);

  const registerOption = (id: string, getValue: () => unknown, getDisabled: () => boolean): (() => void) => {
    registeredOpts.update((prev) => (prev.some((o) => o.id === id) ? prev : [...prev, { id, getValue, getDisabled }]));
    return () => {
      registeredOpts.update((prev) => prev.filter((o) => o.id !== id));
    };
  };

  const registerButton = (id: string): (() => void) => {
    buttonIds.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
    return () => {
      buttonIds.update((prev) => prev.filter((item) => item !== id));
    };
  };

  const getButtonPos = (id: string): { isFirst: boolean; isLast: boolean } | null => {
    const list = buttonIds();
    const index = list.indexOf(id);
    if (index === -1) return null;
    return {
      isFirst: index === 0,
      isLast: index === list.length - 1,
    };
  };

  const hasButtons = () => buttonIds().length > 0;
  const isButtonGroup = () => effOptionType() === "button" || hasButtons();

  const normalizedOptions = computed<RadioOptionType[]>(() =>
    (props.options ?? []).map((opt) =>
      typeof opt === "string" || typeof opt === "number" ? { label: String(opt), value: opt } : opt,
    ),
  );

  const handleGroupArrowKey = (key: string) => {
    if (props.disabled || cfg.componentDisabled()) return;
    if (key !== "ArrowRight" && key !== "ArrowDown" && key !== "ArrowLeft" && key !== "ArrowUp") return;
    const opts =
      props.options !== undefined
        ? normalizedOptions().map((o) => ({ value: o.value, disabled: Boolean(o.disabled) }))
        : registeredOpts().map((o) => ({ value: o.getValue(), disabled: o.getDisabled() }));
    if (!opts.length) return;
    const isRtlHoriz = !isVertical() && cfg.direction() === "rtl";
    const step =
      key === "ArrowDown"
        ? 1
        : key === "ArrowUp"
          ? -1
          : key === "ArrowRight"
            ? (isRtlHoriz ? -1 : 1)
            : (isRtlHoriz ? 1 : -1);
    let idx = opts.findIndex((o) => o.value === val());
    for (let i = 0; i < opts.length; i += 1) {
      idx = idx < 0 ? (step === 1 ? 0 : opts.length - 1) : (idx + step + opts.length) % opts.length;
      if (!opts[idx]?.disabled) {
        ctxValue.select(opts[idx]!.value);
        break;
      }
    }
  };

  const ctxValue: RadioGroupContextValue = {
    value: val,
    disabled: () => props.disabled ?? cfg.componentDisabled(),
    name: () => props.name,
    optionType: effOptionType,
    buttonStyle: effButtonStyle,
    size: effSize,
    block: () => Boolean(props.block),
    vertical: isVertical,
    select: (nextVal) => {
      if (props.value === undefined && isFormBound()) {
        if (nextVal !== val()) {
          props.onChange?.(nextVal);
          formCtx.onFieldChange?.(nextVal);
        }
        return;
      }
      setVal(nextVal);
    },
    registerButton,
    getButtonPos,
    hasButtons,
    registerOption,
    onArrowKey: handleGroupArrowKey,
  };

  return (
    <RadioGroupContext.Provider value={ctxValue}>
      <View
        role="radiogroup"
        class={cx(props.class ?? props.rootClass, sem().classes.root)}
        style={mergeStyles(
          {
            flexDirection: isVertical() ? "column" : "row",
            flexWrap: isButtonGroup() ? "nowrap" : "wrap",
            alignItems: isVertical() ? "stretch" : "center",
            gap: isButtonGroup() ? 0 : 12,
            width: props.block ? "100%" : undefined,
            borderRadius: isButtonGroup() ? token().borderRadius : undefined,
          },
          props.style,
          sem().styles.root,
        )}
      >
        <If when={props.options !== undefined} else={props.children}>
          <Each of={normalizedOptions()} key="index">
            {(opt, idx) => {
              const listLen = () => normalizedOptions().length;
              const content = () => (props.labelRender ? props.labelRender({ item: opt(), index: idx() }) : opt().label);
              return (
                <If
                  when={effOptionType() === "button"}
                  else={
                    <RadioComponent
                      class={cx(opt().class, sem().classes.item)}
                      style={mergeStyles(opt().style, sem().styles.item)}
                      value={opt().value}
                      disabled={opt().disabled}
                      name={props.name}
                      optionType="default"
                      classes={{ icon: sem().classes.itemIcon, label: sem().classes.itemLabel }}
                      styles={{ icon: sem().styles.itemIcon, label: sem().styles.itemLabel }}
                    >
                      {content()}
                    </RadioComponent>
                  }
                >
                  <RadioButton
                    class={cx(opt().class, sem().classes.item)}
                    style={mergeStyles(opt().style, sem().styles.item)}
                    value={opt().value}
                    disabled={opt().disabled}
                    name={props.name}
                    _isFirst={idx() === 0}
                    _isLast={idx() === listLen() - 1}
                  >
                    {content()}
                  </RadioButton>
                </If>
              );
            }}
          </Each>
        </If>
      </View>
    </RadioGroupContext.Provider>
  );
}

export const Radio = Object.assign(RadioComponent, {
  Group: RadioGroup,
  Button: RadioButton,
});

export default Radio;
