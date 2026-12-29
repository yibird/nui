import { cleanup, computed, context, Scroll, signal, View } from "nsh";
import type { InputStyle, JSX, ViewRef, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { PopupOverlay } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, type VariantType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { CloseCircleFilled } from "../_icons";
import { useToken } from "../../theme";
import type { AutoCompleteOptionItem, AutoCompleteProps, AutoCompleteOptionProps } from "./types";

export type { AutoCompleteOptionItem, AutoCompleteSemanticName, AutoCompleteProps, AutoCompleteOptionProps } from "./types";

interface AutoCompleteCollectionCtx {
  registerOption: (opt: AutoCompleteOptionItem) => () => void;
}

const AutoCompleteCollectionContext = context<AutoCompleteCollectionCtx | null>(null);

export function AutoCompleteOption(props: AutoCompleteOptionProps): JSX.Element {
  const ctx = AutoCompleteCollectionContext();
  if (ctx) {
    const unregister = ctx.registerOption({
      value: props.value,
      label: props.label ?? props.children ?? props.value,
      disabled: props.disabled,
    });
    cleanup(unregister);
  }
  return <View style={{ display: "none" }} />;
}

function AutoCompleteComponent(props: AutoCompleteProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const formCtx = useFormItemInputContext();
  const triggerRef = signal<ViewRef | null>(null);
  const triggerWidth = signal(180);
  const focused = signal(false);
  const hovered = signal(false);
  const activeIdx = signal(-1);
  const backfillPreview = signal<string | null>(null);
  const childOptions = signal<AutoCompleteOptionItem[]>([]);

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [val, setVal] = useMergedState<string>("", {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return fv === undefined || fv === null ? "" : String(fv);
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue ?? "",
  });

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen ?? false,
    onChange: (next) => {
      props.onOpenChange?.(next);
      if (!next) {
        activeIdx.set(-1);
        backfillPreview.set(null);
      }
    },
  });

  const isDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const isReadonly = () => Boolean(props.readonly ?? props.readOnly);
  const effectiveSize = () => normalizeSize(props.size ?? cfg.componentSize());
  const effectiveVariant = (): VariantType => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "borderless";
    return cfg.variant() ?? "outlined";
  };
  const effectiveStatus = () => {
    if (props.status === "error" || props.status === "warning") return props.status;
    const fs = formCtx.status();
    return fs === "error" || fs === "warning" ? fs : "";
  };
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const metrics = () => {
    const t = token();
    const s = effectiveSize();
    if (s === "small") return { height: t.controlHeightSM, paddingH: 7, fontSize: t.fontSize, radius: t.borderRadiusSM };
    if (s === "large") return { height: t.controlHeightLG, paddingH: 11, fontSize: t.fontSizeLG, radius: t.borderRadiusLG };
    return { height: t.controlHeight, paddingH: 11, fontSize: t.fontSize, radius: t.borderRadius };
  };

  const normalizedOptions = computed<AutoCompleteOptionItem[]>(() => {
    if (props.options !== undefined) {
      return props.options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : { ...opt, label: opt.label ?? opt.value },
      );
    }
    return childOptions();
  });

  const filteredOptions = computed<AutoCompleteOptionItem[]>(() => {
    const q = val();
    const all = normalizedOptions();
    if (!q || props.filterOption === false) return all;
    if (typeof props.filterOption === "function") {
      return all.filter((opt) => (props.filterOption as (i: string, o: AutoCompleteOptionItem) => boolean)(q, opt));
    }
    const lowerQ = q.toLowerCase();
    return all.filter((opt) => {
      const vStr = String(opt.value).toLowerCase();
      const lStr = typeof opt.label === "string" || typeof opt.label === "number" ? String(opt.label).toLowerCase() : "";
      return vStr.includes(lowerQ) || lStr.includes(lowerQ);
    });
  });

  const selectOption = (opt: AutoCompleteOptionItem) => {
    if (isDisabled() || opt.disabled) return;
    backfillPreview.set(null);
    setVal(opt.value);
    props.onChange?.(opt.value);
    props.onSelect?.(opt.value, opt);
    formCtx.onFieldChange?.(opt.value);
    setOpen(false);
  };

  const handleKeyPress = (e: { key: string }) => {
    const list = filteredOptions();
    if (!list.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!open()) setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      let next = activeIdx();
      for (let i = 0; i < list.length; i += 1) {
        next = next < 0 ? (step === 1 ? 0 : list.length - 1) : (next + step + list.length) % list.length;
        if (!list[next]?.disabled) {
          activeIdx.set(next);
          if (props.backfill && list[next]) backfillPreview.set(list[next]!.value);
          break;
        }
      }
    } else if (e.key === "Enter" && open() && activeIdx() >= 0 && list[activeIdx()] && !list[activeIdx()]!.disabled) {
      selectOption(list[activeIdx()]!);
    }
  };

  const boxStyle = (): ViewStyle => {
    const t = token();
    const m = metrics();
    const v = effectiveVariant();
    const st = effectiveStatus();
    const disabled = isDisabled();
    const statusBorder = st === "error" ? t.colorError : st === "warning" ? t.colorWarning : undefined;
    const statusOutline = st === "error" ? t.colorErrorOutline : st === "warning" ? t.colorWarningOutline : t.controlOutline;

    if (v === "borderless") return { backgroundColor: "transparent", borderWidth: 0, borderRadius: 0 };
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

  const popupWidth = (): number | undefined => {
    if (typeof props.popupMatchSelectWidth === "number") return props.popupMatchSelectWidth;
    if (props.popupMatchSelectWidth === false) return undefined;
    return triggerWidth();
  };

  const registerOption = (opt: AutoCompleteOptionItem) => {
    childOptions.update((prev) => [...prev, opt]);
    return () => {
      childOptions.update((prev) => prev.filter((item) => item !== opt));
    };
  };

  const shouldRenderPopup = () => open() && (filteredOptions().length > 0 || props.notFoundContent !== undefined);

  return (
    <View style={{ position: "relative" }}>
      <If when={props.options === undefined && props.children !== undefined}>
        <AutoCompleteCollectionContext.Provider value={{ registerOption }}>
          <View style={{ display: "none" }}>{props.children}</View>
        </AutoCompleteCollectionContext.Provider>
      </If>

      <View
        ref={(n) => triggerRef.set(n)}
        class={cx(props.class ?? props.rootClass, sem().classes.root)}
        onLayout={(e) => {
          if (e.bounds.size.width > 0) triggerWidth.set(e.bounds.size.width);
        }}
        onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
        onMouseLeave={() => hovered.set(false)}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            height: metrics().height,
            paddingHorizontal: metrics().paddingH,
            gap: 4,
            transitionProperty: "all",
            transitionDuration: 200,
          },
          boxStyle(),
          props.style,
          sem().styles.root,
        )}
      >
        <BaseInput
          class={sem().classes.input}
          value={backfillPreview() ?? val()}
          placeholder={props.placeholder}
          disabled={isDisabled()}
          readonly={isReadonly()}
          autoFocus={props.autoFocus}
          onChange={(e) => {
            backfillPreview.set(null);
            activeIdx.set(-1);
            setVal(e.value);
            props.onChange?.(e.value);
            props.onSearch?.(e.value);
            formCtx.onFieldChange?.(e.value);
            if (!open()) setOpen(true);
          }}
          onKeyPress={handleKeyPress}
          onFocus={() => {
            if (isDisabled() || isReadonly()) return;
            focused.set(true);
            setOpen(true);
            props.onFocus?.();
          }}
          onBlur={() => {
            focused.set(false);
            setOpen(false);
            props.onBlur?.();
            formCtx.onFieldBlur?.();
          }}
          style={mergeStyles<InputStyle>(
            {
              flex: 1,
              minWidth: 0,
              height: Math.max(16, metrics().height - 4),
              paddingHorizontal: 0,
              paddingVertical: 0,
              borderWidth: 0,
              backgroundColor: "transparent",
              fontSize: metrics().fontSize,
              color: isDisabled() ? token().colorTextDisabled : token().colorText,
              placeholderColor: token().colorTextPlaceholder,
              caretColor: effectiveStatus() === "error" ? token().colorError : token().colorPrimary,
            },
            sem().styles.input,
          )}
        />

        <If when={Boolean(props.allowClear) && !isDisabled() && !isReadonly() && val().length > 0}>
          <View
            class={sem().classes.clear}
            role="button"
            accessibilityLabel="Clear"
            onPress={() => {
              backfillPreview.set(null);
              activeIdx.set(-1);
              setVal("");
              props.onChange?.("");
              props.onSearch?.("");
              props.onClear?.();
              formCtx.onFieldChange?.("");
            }}
            style={mergeStyles({ flexShrink: 0, cursor: "pointer", alignItems: "center", justifyContent: "center" }, sem().styles.clear)}
          >
            {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
              ? renderNode(props.allowClear.clearIcon, { fontSize: 12, color: token().colorTextQuaternary })
              : <CloseCircleFilled size={12} color={token().colorTextQuaternary} />}
          </View>
        </If>
      </View>

      <PopupOverlay
        open={shouldRenderPopup()}
        anchor={triggerRef()}
        placement={props.placement ?? "bottomLeft"}
        motion="slide"
        duration={200}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        style={{
          width: popupWidth(),
          minWidth: props.popupMatchSelectWidth === false ? 120 : undefined,
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          boxShadow: token().boxShadowSecondary,
          overflow: "hidden",
        }}
      >
        <Scroll style={{ maxHeight: 256 }}>
          <If
            when={filteredOptions().length > 0}
            else={
              <View style={{ paddingVertical: 16, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" }}>
                {renderNode(props.notFoundContent, { fontSize: token().fontSize, color: token().colorTextDescription })}
              </View>
            }
          >
            <View style={{ padding: 4, gap: 2 }}>
              <Each of={filteredOptions()} key="index">
                {(opt, idx) => {
                  const isActive = () => activeIdx() === idx();
                  const isSelected = () => val() !== "" && opt().value === val();
                  return (
                    <View
                      role="option"
                      accessibilityState={{ selected: isSelected() || isActive(), disabled: Boolean(opt().disabled) }}
                      hoverStyle={!opt().disabled ? { backgroundColor: token().controlItemBgHover } : undefined}
                      onPress={() => selectOption(opt())}
                      style={{
                        minHeight: token().controlHeight,
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        justifyContent: "center",
                        borderRadius: token().borderRadiusSM,
                        backgroundColor: isSelected()
                          ? token().controlItemBgActive
                          : isActive()
                            ? token().controlItemBgHover
                            : "transparent",
                        cursor: opt().disabled ? "not-allowed" : "pointer",
                        transitionProperty: "background-color",
                        transitionDuration: 200,
                      }}
                    >
                      {renderNode(opt().label ?? opt().value, {
                        fontSize: token().fontSize,
                        fontWeight: isSelected() ? "600" : "400",
                        color: opt().disabled ? token().colorTextDisabled : token().colorText,
                      })}
                    </View>
                  );
                }}
              </Each>
            </View>
          </If>
        </Scroll>
      </PopupOverlay>
    </View>
  );
}

export const AutoComplete = Object.assign(AutoCompleteComponent, {
  Option: AutoCompleteOption,
});

export default AutoComplete;
