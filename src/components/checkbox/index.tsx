import { Animated, cleanup, computed, context, createAnimatedValue, effect, signal, View } from "nsh";
import type { JSX, ViewRef, ViewStyle } from "nsh";
import { EASE_OUT_BACK } from "../_constant/motion";
import { useMergedState } from "../_hooks";
import { motionDuration, useWave } from "../_internal";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Check, renderTintedNode } from "../_icons";
import { useToken } from "../../theme";
import type { CheckedValueType, CheckboxOptionType, CheckboxGroupContextValue, CheckboxProps, CheckboxGroupProps } from "./types";

export type { CheckedValueType, CheckboxChangeEvent, CheckboxOptionType, CheckboxGroupContextValue, CheckboxSemanticName, CheckboxProps, CheckboxGroupSemanticName, CheckboxGroupProps } from "./types";

export const CheckboxGroupContext = context<CheckboxGroupContextValue | null>(null);

function CheckboxCheckScale(props: { size: number; color: string; motion: boolean }): JSX.Element {
  const sc = createAnimatedValue(props.motion ? 0 : 1);
  if (props.motion) {
    const anim = Animated.timing(sc, { toValue: 1, duration: 160, easing: EASE_OUT_BACK });
    anim.start();
    cleanup(() => anim.stop());
  }
  return (
    <View style={{ transform: [{ scale: sc }], alignItems: "center", justifyContent: "center" }}>
      <Check size={props.size} color={props.color} strokeWidth={2.6} />
    </View>
  );
}

function CheckboxComponent(props: CheckboxProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const groupCtx = CheckboxGroupContext();
  const hovered = signal(false);
  const focused = signal(false);
  const wave = useWave();
  let cbRef: ViewRef | null = null;
  let didAutoFocus = false;

  const trueVal = () => (props.checkedValue !== undefined ? props.checkedValue : true);
  const falseVal = () => (props.unCheckedValue !== undefined ? props.unCheckedValue : false);

  const inGroup = () => !props.skipGroup && groupCtx !== null;
  const isFormBound = () => !inGroup() && formCtx.isFormItemInput() && Boolean(formCtx.name?.());

  const [innerChecked, setInnerChecked] = useMergedState<CheckedValueType>(
    () => (props.unCheckedValue !== undefined ? props.unCheckedValue : false),
    {
      value: () => {
        if (props.checked !== undefined) return props.checked;
        if (isFormBound()) {
          const fv = formCtx.value?.();
          if (fv === undefined) return falseVal();
          if (props.checkedValue !== undefined || props.unCheckedValue !== undefined) {
            return fv as CheckedValueType;
          }
          return Boolean(fv);
        }
        return undefined;
      },
      defaultValue: () => props.defaultChecked,
    },
  );

  const isChecked = () => {
    if (inGroup()) {
      return groupCtx!.valueSet
        ? groupCtx!.valueSet().has(props.value)
        : groupCtx!.value().includes(props.value);
    }
    return innerChecked() === trueVal();
  };
  const isDisabled = () => Boolean(props.disabled ?? (inGroup() ? groupCtx!.disabled() : undefined) ?? cfg.componentDisabled());
  effect(() => {
    if (props.autoFocus && !isDisabled() && !didAutoFocus) {
      didAutoFocus = true;
      queueMicrotask(() => cbRef?.focus());
    }
  });
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const boxSize = () => token().controlInteractiveSize || 16;

  const handlePress = () => {
    if (isDisabled()) return;
    props.onClick?.();
    if (inGroup()) {
      const nextChecked = !(groupCtx!.valueSet
        ? groupCtx!.valueSet().has(props.value)
        : groupCtx!.value().includes(props.value));
      if (nextChecked) wave.trigger(token().colorPrimary);
      groupCtx!.toggleOption({ value: props.value, disabled: props.disabled });
      props.onChange?.({
        target: { checked: nextChecked, value: props.value, name: props.name ?? groupCtx!.name() },
        checked: nextChecked,
        value: props.value,
      });
      return;
    }
    const nextBool = !isChecked();
    if (nextBool) wave.trigger(token().colorPrimary);
    if (!isFormBound()) setInnerChecked(nextBool ? trueVal() : falseVal());
    props.onChange?.({
      target: { checked: nextBool, value: props.value, name: props.name },
      checked: nextBool,
      value: props.value,
    });
    formCtx.onFieldChange?.(nextBool ? trueVal() : falseVal());
  };

  const indicatorStyle = (): ViewStyle => {
    const t = token();
    const checked = isChecked();
    const filled = checked && !props.indeterminate;
    const disabled = isDisabled();
    const sz = boxSize();
    return {
      position: "relative",
      width: sz,
      height: sz,
      borderRadius: t.borderRadiusSM,
      borderWidth: t.lineWidth,
      borderColor: disabled
        ? t.colorBorderDisabled
        : filled
          ? hovered()
            ? "transparent"
            : t.colorPrimary
          : hovered()
            ? t.colorPrimary
            : t.colorBorder,
      backgroundColor: disabled
        ? t.colorBgContainerDisabled
        : filled
          ? hovered()
            ? t.colorPrimaryHover
            : t.colorPrimary
          : t.colorBgContainer,
      boxShadow: focused() && !disabled && t.focusOutline ? `0 0 0 ${t.controlOutlineWidth}px ${t.controlOutline}` : undefined,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      transitionProperty: "background-color, border-color",
      transitionDuration: motionDuration(t, 200),
    };
  };

  return (
    <View
      ref={(node) => { cbRef = node; }}
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      role="checkbox"
      accessibilityState={{
        checked: props.indeterminate ? "mixed" : isChecked(),
        disabled: isDisabled(),
      }}
      focusable={!isDisabled()}
      onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      onFocus={() => {
        focused.set(true);
        props.onFocus?.();
      }}
      onBlur={() => {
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
      <View class={sem().classes.icon} style={mergeStyles(indicatorStyle(), sem().styles.icon)}>
        <If
          when={props.indeterminate}
          else={
            <If when={isChecked()}>
              <CheckboxCheckScale
                size={Math.max(10, boxSize() - 4)}
                color={isDisabled() ? token().colorTextDisabled : token().colorTextLightSolid}
                motion={token().motion !== false}
              />
            </If>
          }
        >
          <View
            style={{
              width: Math.max(6, Math.round(boxSize() * 0.5)),
              height: Math.max(6, Math.round(boxSize() * 0.5)),
              backgroundColor: isDisabled() ? token().colorTextDisabled : token().colorPrimary,
              borderRadius: 1,
            }}
          />
        </If>
        {wave.view({ borderRadius: token().borderRadiusSM, borderWidth: token().lineWidth })}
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
  );
}

// ---------------------------------------------------------------------------
// CheckboxGroup
// ---------------------------------------------------------------------------

export function CheckboxGroup(props: CheckboxGroupProps): JSX.Element {
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [selected, setSelected] = useMergedState<unknown[]>([], {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return Array.isArray(fv) ? fv : [];
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue ?? [],
    onChange: (next) => {
      props.onChange?.(next);
      formCtx.onFieldChange?.(next);
    },
  });

  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));
  const groupDisabled = () => props.disabled ?? cfg.componentDisabled();

  const selectedSet = computed<Set<unknown>>(() => new Set(selected()));
  const normalizedOptions = computed<CheckboxOptionType[]>(() =>
    (props.options ?? []).map((opt) => {
      if (typeof opt === "string" || typeof opt === "number") {
        return { label: String(opt), value: opt };
      }
      return opt;
    }),
  );

  const toggleOption = (option: { value: unknown; disabled?: boolean }) => {
    if (option.disabled ?? groupDisabled()) return;
    const cur = selected();
    const exists = selectedSet().has(option.value);
    const next = exists ? cur.filter((v) => v !== option.value) : [...cur, option.value];
    setSelected(next);
  };

  const ctxValue: CheckboxGroupContextValue = {
    value: selected,
    valueSet: selectedSet,
    disabled: groupDisabled,
    name: () => props.name,
    toggleOption,
  };

  return (
    <CheckboxGroupContext.Provider value={ctxValue}>
      <View
        role="group"
        class={cx(props.class ?? props.rootClass, sem().classes.root)}
        style={mergeStyles(
          {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
          },
          props.style,
          sem().styles.root,
        )}
      >
        <If when={props.options !== undefined} else={props.children}>
          <Each of={normalizedOptions()} key="index">
            {(opt, idx) => (
              <CheckboxComponent
                class={cx(opt().class, sem().classes.item)}
                style={mergeStyles(opt().style, sem().styles.item)}
                value={opt().value}
                disabled={opt().disabled}
                name={props.name}
                onChange={opt().onChange}
                classes={{ icon: sem().classes.itemIcon, label: sem().classes.itemLabel }}
                styles={{ icon: sem().styles.itemIcon, label: sem().styles.itemLabel }}
              >
                {props.labelRender ? props.labelRender({ item: opt(), index: idx() }) : opt().label}
              </CheckboxComponent>
            )}
          </Each>
        </If>
      </View>
    </CheckboxGroupContext.Provider>
  );
}

export const Checkbox = Object.assign(CheckboxComponent, {
  Group: CheckboxGroup,
});

export default Checkbox;
