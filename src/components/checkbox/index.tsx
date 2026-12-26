import { context, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useConfig } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Icon } from "../icon";
import { useToken } from "../../theme";

export type CheckedValueType = boolean | string | number | object;

export interface CheckboxChangeEvent {
  target: {
    checked: boolean;
    value?: unknown;
    name?: string;
  };
  checked: boolean;
  value?: unknown;
}

export interface CheckboxOptionType {
  label: JSX.Element;
  value: unknown;
  style?: StyleProp<ViewStyle>;
  class?: string;
  disabled?: boolean;
  title?: string;
  onChange?: (e: CheckboxChangeEvent) => void;
}

export interface CheckboxGroupContextValue {
  value: () => unknown[];
  disabled: () => boolean | undefined;
  name: () => string | undefined;
  toggleOption: (option: { value: unknown; disabled?: boolean }) => void;
}

export const CheckboxGroupContext = context<CheckboxGroupContextValue | null>(null);

export type CheckboxSemanticName = "root" | "icon" | "label";

export interface CheckboxProps {
  checked?: CheckedValueType;
  defaultChecked?: CheckedValueType;
  indeterminate?: boolean;
  disabled?: boolean;
  value?: unknown;
  name?: string;
  checkedValue?: CheckedValueType;
  unCheckedValue?: CheckedValueType;
  skipGroup?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<CheckboxProps, CheckboxSemanticName>;
  styles?: SemanticStylesType<CheckboxProps, CheckboxSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (e: CheckboxChangeEvent) => void;
  onClick?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

function CheckboxComponent(props: CheckboxProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const groupCtx = CheckboxGroupContext();
  const hovered = signal(false);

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
          if (fv === undefined) return undefined;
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
    if (inGroup()) return groupCtx!.value().includes(props.value);
    return innerChecked() === trueVal();
  };
  const isDisabled = () => Boolean(props.disabled ?? (inGroup() ? groupCtx!.disabled() : undefined) ?? cfg.componentDisabled());
  const sem = () => resolveSemantic(props, props.classes, props.styles);
  const boxSize = () => token().controlInteractiveSize || 16;

  const handlePress = () => {
    if (isDisabled()) return;
    props.onClick?.();
    if (inGroup()) {
      groupCtx!.toggleOption({ value: props.value, disabled: props.disabled });
      const nextChecked = !groupCtx!.value().includes(props.value);
      props.onChange?.({
        target: { checked: nextChecked, value: props.value, name: props.name ?? groupCtx!.name() },
        checked: nextChecked,
        value: props.value,
      });
      return;
    }
    const nextBool = !isChecked();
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
    const ind = Boolean(props.indeterminate);
    const disabled = isDisabled();
    const sz = boxSize();
    return {
      width: sz,
      height: sz,
      borderRadius: t.borderRadiusSM,
      borderWidth: t.lineWidth,
      borderColor: disabled
        ? t.colorBorderDisabled
        : checked
          ? t.colorPrimary
          : hovered() || ind
            ? t.colorPrimary
            : t.colorBorder,
      backgroundColor: disabled
        ? t.colorBgContainerDisabled
        : checked
          ? t.colorPrimary
          : t.colorBgContainer,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      transitionProperty: "all",
      transitionDuration: 150,
    };
  };

  return (
    <View
      class={cx(props.class ?? props.rootClass, sem().classes.root)}
      role="checkbox"
      accessibilityState={{
        checked: props.indeterminate ? "mixed" : isChecked(),
        disabled: isDisabled(),
      }}
      focusable={!isDisabled()}
      onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      onFocus={() => props.onFocus?.()}
      onBlur={() => {
        props.onBlur?.();
        if (!inGroup()) formCtx.onFieldBlur?.();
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
              <Icon
                name="check"
                size={Math.max(10, boxSize() - 4)}
                color={isDisabled() ? token().colorTextDisabled : token().colorTextLightSolid}
                strokeWidth={2.6}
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
      </View>

      <If when={props.children !== undefined}>
        <View class={sem().classes.label} style={{ flexShrink: 1 }}>
          {renderNode(
            props.children,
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

export type CheckboxGroupSemanticName = "root" | "item" | "itemIcon" | "itemLabel";

export interface CheckboxGroupProps {
  options?: Array<CheckboxOptionType | string | number>;
  value?: unknown[];
  defaultValue?: unknown[];
  disabled?: boolean;
  name?: string;
  labelRender?: (params: { item: CheckboxOptionType; index: number }) => JSX.Element;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<CheckboxGroupProps, CheckboxGroupSemanticName>;
  styles?: SemanticStylesType<CheckboxGroupProps, CheckboxGroupSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (checkedValue: unknown[]) => void;
}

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

  const sem = () => resolveSemantic(props, props.classes, props.styles);
  const groupDisabled = () => props.disabled ?? cfg.componentDisabled();

  const normalizedOptions = (): CheckboxOptionType[] =>
    (props.options ?? []).map((opt) => {
      if (typeof opt === "string" || typeof opt === "number") {
        return { label: String(opt), value: opt };
      }
      return opt;
    });

  const toggleOption = (option: { value: unknown; disabled?: boolean }) => {
    if (groupDisabled() || option.disabled) return;
    const cur = selected();
    const exists = cur.includes(option.value);
    const next = exists ? cur.filter((v) => v !== option.value) : [...cur, option.value];
    setSelected(next);
  };

  const ctxValue: CheckboxGroupContextValue = {
    value: selected,
    disabled: () => props.disabled,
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
            gap: 12,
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
