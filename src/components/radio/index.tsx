import { cleanup, context, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, type SizeType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { useToken } from "../../theme";

export type RadioGroupButtonStyle = "outline" | "solid";
export type RadioGroupOptionType = "default" | "button";

export interface RadioOptionType {
  label: JSX.Element;
  value: unknown;
  disabled?: boolean;
  class?: string;
  style?: StyleProp<ViewStyle>;
  title?: string;
}

export interface RadioChangeEvent {
  target: {
    checked: boolean;
    value?: unknown;
    name?: string;
  };
  checked: boolean;
  value?: unknown;
}

export interface RadioGroupContextValue {
  value: () => unknown;
  disabled: () => boolean | undefined;
  name: () => string | undefined;
  optionType: () => RadioGroupOptionType;
  buttonStyle: () => RadioGroupButtonStyle;
  size: () => "small" | "middle" | "large";
  block: () => boolean;
  vertical: () => boolean;
  select: (value: unknown) => void;
  registerButton: (id: string) => () => void;
  getButtonPos: (id: string) => { isFirst: boolean; isLast: boolean } | null;
  hasButtons: () => boolean;
}

export const RadioGroupContext = context<RadioGroupContextValue | null>(null);

export type RadioSemanticName = "root" | "icon" | "label";

export interface RadioProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  value?: unknown;
  name?: string;
  optionType?: RadioGroupOptionType;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<RadioProps, RadioSemanticName>;
  styles?: SemanticStylesType<RadioProps, RadioSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (e: RadioChangeEvent) => void;
  onClick?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

function RadioComponent(props: RadioProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const groupCtx = RadioGroupContext();
  const hovered = signal(false);

  const isFormBound = () => !groupCtx && formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [innerChecked, setInnerChecked] = useMergedState<boolean>(false, {
    value: () => {
      if (props.checked !== undefined) return props.checked;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        if (fv === undefined) return undefined;
        return props.value !== undefined ? fv === props.value : Boolean(fv);
      }
      return undefined;
    },
    defaultValue: () => props.defaultChecked ?? false,
  });

  const effectiveOptionType = (): RadioGroupOptionType => props.optionType ?? groupCtx?.optionType() ?? "default";
  const isChecked = () => (groupCtx ? groupCtx.value() === props.value : innerChecked());
  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.disabled() ?? cfg.componentDisabled());
  const sem = () => resolveSemantic(props, props.classes, props.styles);
  const circleSize = () => token().controlInteractiveSize || 16;

  const handlePress = () => {
    if (isDisabled()) return;
    props.onClick?.();
    if (groupCtx) {
      if (groupCtx.value() !== props.value) {
        groupCtx.select(props.value);
      }
    } else if (!innerChecked()) {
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
          role="radio"
          class={cx(props.class ?? props.rootClass, sem().classes.root)}
          accessibilityState={{ checked: isChecked(), disabled: isDisabled() }}
          focusable={!isDisabled()}
          onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
          onMouseLeave={() => hovered.set(false)}
          onFocus={() => props.onFocus?.()}
          onBlur={() => {
            props.onBlur?.();
            if (!groupCtx) formCtx.onFieldBlur?.();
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
                width: circleSize(),
                height: circleSize(),
                borderRadius: circleSize() / 2,
                borderWidth: token().lineWidth,
                borderColor: isDisabled()
                  ? token().colorBorderDisabled
                  : isChecked() || hovered()
                    ? token().colorPrimary
                    : token().colorBorder,
                backgroundColor: isDisabled()
                  ? token().colorBgContainerDisabled
                  : isChecked()
                    ? token().colorPrimary
                    : token().colorBgContainer,
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transitionProperty: "all",
                transitionDuration: 150,
              },
              sem().styles.icon,
            )}
          >
            <If when={isChecked()}>
              <View
                style={{
                  width: Math.max(6, Math.round(circleSize() * 0.42)),
                  height: Math.max(6, Math.round(circleSize() * 0.42)),
                  borderRadius: 999,
                  backgroundColor: isDisabled() ? token().colorTextDisabled : token().colorWhite,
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
      }
    >
      <RadioButton
        value={props.value}
        checked={props.checked}
        defaultChecked={props.defaultChecked}
        disabled={props.disabled}
        name={props.name}
        class={props.class ?? props.rootClass}
        style={props.style}
        onChange={props.onChange}
        onClick={props.onClick}
      >
        {props.children}
      </RadioButton>
    </If>
  );
}

// ---------------------------------------------------------------------------
// RadioButton
// ---------------------------------------------------------------------------

export interface RadioButtonProps extends RadioProps {
  /** Internal position flags applied by RadioGroup when rendering options */
  _isFirst?: boolean;
  _isLast?: boolean;
}

export function RadioButton(props: RadioButtonProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const groupCtx = RadioGroupContext();
  const hovered = signal(false);
  const btnId = genUid("radio-btn");

  if (groupCtx) {
    const unregister = groupCtx.registerButton(btnId);
    cleanup(unregister);
  }

  const pos = () => groupCtx?.getButtonPos(btnId) ?? null;
  const isFirst = () => props._isFirst ?? pos()?.isFirst;
  const isLast = () => props._isLast ?? pos()?.isLast;

  const [innerChecked, setInnerChecked] = useMergedState<boolean>(false, {
    value: () => props.checked,
    defaultValue: () => props.defaultChecked ?? false,
  });

  const isChecked = () => (groupCtx ? groupCtx.value() === props.value : innerChecked());
  const isDisabled = () => Boolean(props.disabled ?? groupCtx?.disabled() ?? cfg.componentDisabled());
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
    if (groupCtx) {
      if (groupCtx.value() !== props.value) groupCtx.select(props.value);
    } else if (!innerChecked()) {
      setInnerChecked(true);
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
      return { borderRadius: 0 };
    }
    if (isVertical()) {
      return {
        borderTopLeftRadius: first ? r : 0,
        borderTopRightRadius: first ? r : 0,
        borderBottomLeftRadius: last ? r : 0,
        borderBottomRightRadius: last ? r : 0,
      };
    }
    return {
      borderTopLeftRadius: first ? r : 0,
      borderBottomLeftRadius: first ? r : 0,
      borderTopRightRadius: last ? r : 0,
      borderBottomRightRadius: last ? r : 0,
    };
  };

  return (
    <View
      role="radio"
      class={props.class ?? props.rootClass}
      accessibilityState={{ checked: isChecked(), disabled: isDisabled() }}
      focusable={!isDisabled()}
      onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
      onMouseLeave={() => hovered.set(false)}
      onPress={handlePress}
      style={mergeStyles(
        {
          height: metrics().height,
          paddingHorizontal: metrics().paddingH,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: visual().bg,
          borderWidth: token().lineWidth,
          borderColor: visual().border,
          marginLeft: !isVertical() && isFirst() === false ? -token().lineWidth : 0,
          marginTop: isVertical() && isFirst() === false ? -token().lineWidth : 0,
          zIndex: isChecked() ? 1 : 0,
          flex: isBlock() && !isVertical() ? 1 : undefined,
          cursor: isDisabled() ? "not-allowed" : "pointer",
          transitionProperty: "all",
          transitionDuration: 150,
        },
        radiusStyle(),
        props.style,
      )}
    >
      {renderNode(props.children, { fontSize: metrics().fontSize, color: visual().text })}
    </View>
  );
}

// ---------------------------------------------------------------------------
// RadioGroup
// ---------------------------------------------------------------------------

export type RadioGroupSemanticName = "root" | "item" | "itemIcon" | "itemLabel";

export interface RadioGroupProps {
  options?: Array<RadioOptionType | string | number>;
  value?: unknown;
  defaultValue?: unknown;
  size?: SizeType;
  disabled?: boolean;
  name?: string;
  optionType?: RadioGroupOptionType;
  buttonStyle?: RadioGroupButtonStyle;
  block?: boolean;
  vertical?: boolean;
  orientation?: "horizontal" | "vertical";
  labelRender?: (params: { item: RadioOptionType; index: number }) => JSX.Element;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<RadioGroupProps, RadioGroupSemanticName>;
  styles?: SemanticStylesType<RadioGroupProps, RadioGroupSemanticName, ViewStyle & TextStyle>;
  children?: JSX.Element;
  onChange?: (value: unknown) => void;
}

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
  const sem = () => resolveSemantic(props, props.classes, props.styles);
  const buttonIds = signal<string[]>([]);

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

  const normalizedOptions = (): RadioOptionType[] =>
    (props.options ?? []).map((opt) =>
      typeof opt === "string" || typeof opt === "number" ? { label: String(opt), value: opt } : opt,
    );

  const ctxValue: RadioGroupContextValue = {
    value: val,
    disabled: () => props.disabled,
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
