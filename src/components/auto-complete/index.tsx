import { cleanup, computed, context, Scroll, signal, View } from "nsh";
import type { InputStyle, JSX, ViewRef, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { getFieldBoxStyle, motionDuration, PopupOverlay } from "../_internal";
import { cx, mergeStyles } from "../_utils/style";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { normalizeSize, useConfig, type VariantType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { CloseCircleFilled, renderTintedNode } from "../_icons";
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
  if (formCtx.registerFeedbackHost) {
    cleanup(formCtx.registerFeedbackHost());
  }
  const triggerRef = signal<ViewRef | null>(null);
  const triggerWidth = signal(180);
  const focused = signal(false);
  const hovered = signal(false);
  const popupHovered = signal(false);
  const clearHovered = signal(false);
  const activeIdx = signal(-1);
  const backfillPreview = signal<string | null>(null);
  const childOptions = signal<AutoCompleteOptionItem[]>([]);
  let blurTimer: ReturnType<typeof setTimeout> | undefined;
  let suppressFocusOpenUntil = 0;

  const cancelBlurTimer = () => {
    if (blurTimer !== undefined) {
      clearTimeout(blurTimer);
      blurTimer = undefined;
    }
  };
  cleanup(cancelBlurTimer);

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

  const effectiveFilterOpt = () => {
    if (typeof props.showSearch === "object" && props.showSearch.filterOption !== undefined) {
      return props.showSearch.filterOption;
    }
    return props.filterOption;
  };

  interface ACRow {
    kind: "group" | "option";
    key: string;
    label?: JSX.Element;
    option?: AutoCompleteOptionItem;
    optIdx?: number;
  }

  const displayRows = computed<ACRow[]>(() => {
    const q = val();
    const fo = effectiveFilterOpt();
    const match = (opt: AutoCompleteOptionItem) => {
      if (!q || fo === false) return true;
      if (typeof fo === "function") return fo(q, opt);
      const lowerQ = q.toLowerCase();
      const vStr = String(opt.value).toLowerCase();
      const lStr = typeof opt.label === "string" || typeof opt.label === "number" ? String(opt.label).toLowerCase() : "";
      return vStr.includes(lowerQ) || lStr.includes(lowerQ);
    };
    const rows: ACRow[] = [];
    let oi = 0;
    for (const opt of normalizedOptions()) {
      if (Array.isArray(opt.options)) {
        const matched = opt.options.filter(match);
        if (matched.length > 0) {
          rows.push({ kind: "group", key: `g-${String(opt.label ?? oi)}`, label: opt.label });
          for (const sub of matched) {
            rows.push({ kind: "option", key: `o-${sub.value}-${oi}`, option: sub, optIdx: oi++ });
          }
        }
      } else if (match(opt)) {
        rows.push({ kind: "option", key: `o-${opt.value}-${oi}`, option: opt, optIdx: oi++ });
      }
    }
    return rows;
  });

  const filteredOptions = computed<AutoCompleteOptionItem[]>(() =>
    displayRows().filter((r) => r.kind === "option" && r.option).map((r) => r.option!),
  );

  const selectOption = (opt: AutoCompleteOptionItem) => {
    if (isDisabled() || opt.disabled) return;
    cancelBlurTimer();
    backfillPreview.set(null);
    setVal(opt.value);
    props.onChange?.(opt.value);
    props.onSelect?.(opt.value, opt);
    formCtx.onFieldChange?.(opt.value);
    setOpen(false);
  };

  const handleKeyPress = (e: { key: string }) => {
    if (e.key === "Escape") {
      backfillPreview.set(null);
      activeIdx.set(-1);
      setOpen(false);
      return;
    }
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

  const boxStyle = (): ViewStyle =>
    getFieldBoxStyle(
      effectiveVariant(),
      effectiveStatus(),
      focused(),
      hovered(),
      isDisabled(),
      metrics().radius,
      token(),
    );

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

  const hasCustomInput = () => props.options !== undefined && props.children !== undefined;

  return (
    <View style={{ position: "relative" }}>
      <If when={props.options === undefined && props.children !== undefined}>
        <AutoCompleteCollectionContext.Provider value={{ registerOption }}>
          <View style={{ display: "none" }}>{props.children}</View>
        </AutoCompleteCollectionContext.Provider>
      </If>

      <If
        when={hasCustomInput()}
        else={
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
                transitionProperty: "colors",
                transitionDuration: motionDuration(token(), 200),
              },
              boxStyle(),
              props.style,
              sem().styles.root,
            )}
          >
            <If when={props.prefix !== undefined}>
              <View class={sem().classes.prefix} style={mergeStyles({ flexShrink: 0, alignItems: "center", justifyContent: "center" }, sem().styles.prefix)}>
                {renderTintedNode(props.prefix, () => token().colorTextSecondary, { fontSize: metrics().fontSize, color: token().colorTextSecondary })}
              </View>
            </If>
            <BaseInput
              class={sem().classes.input}
              value={backfillPreview() ?? val()}
              placeholder={props.placeholder}
              disabled={isDisabled()}
              readonly={isReadonly()}
              autoFocus={props.autoFocus}
              onChange={(e) => {
                suppressFocusOpenUntil = 0;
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
                cancelBlurTimer();
                focused.set(true);
                if (Date.now() >= suppressFocusOpenUntil) {
                  setOpen(true);
                }
                props.onFocus?.();
              }}
              onBlur={() => {
                focused.set(false);
                props.onBlur?.();
                formCtx.onFieldBlur?.();
                cancelBlurTimer();
                blurTimer = setTimeout(() => {
                  blurTimer = undefined;
                  if (!popupHovered()) setOpen(false);
                }, 140);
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
                onMouseEnter={() => clearHovered.set(true)}
                onMouseLeave={() => clearHovered.set(false)}
                onPress={() => {
                  cancelBlurTimer();
                  suppressFocusOpenUntil = Date.now() + 250;
                  backfillPreview.set(null);
                  activeIdx.set(-1);
                  setVal("");
                  props.onChange?.("");
                  props.onSearch?.("");
                  props.onClear?.();
                  formCtx.onFieldChange?.("");
                  setOpen(false);
                }}
                style={mergeStyles({ flexShrink: 0, cursor: "pointer", alignItems: "center", justifyContent: "center" }, sem().styles.clear)}
              >
                {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
                  ? renderTintedNode(
                      props.allowClear.clearIcon,
                      () => (clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary),
                      { fontSize: 12, color: clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary },
                    )
                  : (
                    <CloseCircleFilled
                      size={12}
                      color={clearHovered() ? token().colorTextTertiary : token().colorTextQuaternary}
                    />
                  )}
              </View>
            </If>

            <If when={formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)}>
              <View style={{ flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
                {() => formCtx.feedbackIcon!()}
              </View>
            </If>

            <If when={props.suffix !== undefined || props.suffixIcon !== undefined}>
              <View style={{ flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
                {renderTintedNode(props.suffix ?? props.suffixIcon, () => token().colorTextQuaternary, { fontSize: metrics().fontSize, color: token().colorTextQuaternary })}
              </View>
            </If>
          </View>
        }
      >
        <View
          ref={(n) => triggerRef.set(n)}
          class={cx(props.class ?? props.rootClass, sem().classes.root)}
          onLayout={(e) => {
            if (e.bounds.size.width > 0) triggerWidth.set(e.bounds.size.width);
          }}
          onPress={() => {
            if (!isDisabled() && !isReadonly()) setOpen(true);
          }}
          style={props.style}
        >
          {props.children}
        </View>
      </If>

      <PopupOverlay
        open={shouldRenderPopup()}
        anchor={triggerRef()}
        placement={props.placement ?? "bottomLeft"}
        motion="slide"
        duration={200}
        onPressOutside={() => {
          popupHovered.set(false);
          setOpen(false);
        }}
        onCancel={() => {
          popupHovered.set(false);
          setOpen(false);
        }}
        onMouseEnter={() => {
          popupHovered.set(true);
          cancelBlurTimer();
        }}
        onMouseLeave={() => popupHovered.set(false)}
        style={{
          width: popupWidth(),
          minWidth: props.popupMatchSelectWidth === false ? 120 : undefined,
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          boxShadow: token().boxShadowSecondary,
          overflow: "hidden",
        }}
      >
        {(() => {
          const listNode = (
            <Scroll style={{ maxHeight: 256 }}>
              <If
                when={filteredOptions().length > 0}
                else={
                  <View style={{ paddingVertical: 16, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" }}>
                    {renderTintedNode(props.notFoundContent, () => token().colorTextDescription, { fontSize: token().fontSize, color: token().colorTextDescription })}
                  </View>
                }
              >
                <View style={{ padding: 4, gap: 2 }}>
                  <Each of={displayRows()} key={(r) => r.key}>
                    {(row) => {
                      const isGroup = () => row().kind === "group";
                      const opt = () => row().option!;
                      const isActive = () => activeIdx() === row().optIdx;
                      const isSelected = () => !isGroup() && val() !== "" && opt().value === val();
                      return (
                        <If
                          when={isGroup()}
                          else={
                            <View
                              role="option"
                              accessibilityState={{ selected: isSelected() || isActive(), disabled: Boolean(opt().disabled) }}
                              hoverStyle={
                                !opt().disabled
                                  ? { backgroundColor: isSelected() ? token().controlItemBgActiveHover : token().controlItemBgHover }
                                  : undefined
                              }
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
                                transitionDuration: motionDuration(token(), 200),
                              }}
                            >
                              {props.optionRender
                                ? renderTintedNode(
                                    props.optionRender({ option: opt(), index: row().optIdx ?? 0 }),
                                    () => (opt().disabled ? token().colorTextDisabled : token().colorText),
                                    {
                                      fontSize: token().fontSize,
                                      color: opt().disabled ? token().colorTextDisabled : token().colorText,
                                    },
                                  )
                                : renderTintedNode(
                                    opt().label ?? opt().value,
                                    () => (opt().disabled ? token().colorTextDisabled : token().colorText),
                                    {
                                      fontSize: token().fontSize,
                                      fontWeight: isSelected() ? "600" : "400",
                                      color: opt().disabled ? token().colorTextDisabled : token().colorText,
                                    },
                                  )}
                            </View>
                          }
                        >
                          <View style={{ paddingHorizontal: 12, paddingTop: 6, paddingBottom: 4 }}>
                            {renderNode(row().label, { fontSize: token().fontSizeSM, color: token().colorTextDescription })}
                          </View>
                        </If>
                      );
                    }}
                  </Each>
                </View>
              </If>
            </Scroll>
          );
          const renderer = props.popupRender ?? props.dropdownRender;
          return renderer ? renderer(listNode) : listNode;
        })()}
      </PopupOverlay>
    </View>
  );
}

export const AutoComplete = Object.assign(AutoCompleteComponent, {
  Option: AutoCompleteOption,
});

export default AutoComplete;
