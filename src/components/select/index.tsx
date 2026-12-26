import { cleanup, computed, context, Scroll, signal, Text, View } from "nsh";
import type { InputRef, InputStyle, JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { useMergedState } from "../_hooks";
import { PopupOverlay, type AntdPlacement } from "../_internal";
import { genUid, renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { alphaColor, cx, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, useLocale, type SizeType, type VariantType } from "../config-provider";
import { useFormItemInputContext } from "../form/context";
import { Icon } from "../icon";
import { SpaceCompactContext, type SpaceCompactPosition } from "../space/context";
import { useToken } from "../../theme";

export type RawValue = string | number;

export interface LabeledValue {
  key?: string;
  value: RawValue;
  label: JSX.Element;
}

export type SelectValue = RawValue | RawValue[] | LabeledValue | LabeledValue[] | undefined;

export interface SelectOptionItem {
  value?: RawValue;
  label?: JSX.Element;
  disabled?: boolean;
  options?: SelectOptionItem[];
  title?: string;
  [key: string]: unknown;
}

export interface SelectFieldNames {
  label?: string;
  value?: string;
  options?: string;
}

export type SelectSemanticName =
  | "root"
  | "prefix"
  | "suffix"
  | "input"
  | "placeholder"
  | "content"
  | "item"
  | "itemContent"
  | "itemRemove"
  | "clear";

export interface SelectProps {
  mode?: "multiple" | "tags";
  value?: SelectValue;
  defaultValue?: SelectValue;
  options?: SelectOptionItem[];
  fieldNames?: SelectFieldNames;
  showSearch?: boolean;
  filterOption?: boolean | ((input: string, option: SelectOptionItem) => boolean);
  allowClear?: boolean | { clearIcon?: JSX.Element };
  loading?: boolean;
  disabled?: boolean;
  size?: SizeType;
  variant?: VariantType;
  bordered?: boolean;
  status?: "" | "warning" | "error";
  placeholder?: JSX.Element;
  maxTagCount?: number | "responsive";
  maxTagPlaceholder?: (omittedValues: LabeledValue[]) => JSX.Element;
  labelInValue?: boolean;
  notFoundContent?: JSX.Element;
  optionRender?: (params: { option: SelectOptionItem; index: number }) => JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  dropdownRender?: (menu: JSX.Element) => JSX.Element;
  popupMatchSelectWidth?: boolean | number;
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  showArrow?: boolean;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<SelectProps, SelectSemanticName>;
  styles?: SemanticStylesType<SelectProps, SelectSemanticName, ViewStyle & TextStyle & InputStyle>;
  children?: JSX.Element;
  onChange?: (value: SelectValue, option?: SelectOptionItem | SelectOptionItem[]) => void;
  onSearch?: (value: string) => void;
  onSelect?: (value: RawValue | LabeledValue, option: SelectOptionItem) => void;
  onDeselect?: (value: RawValue | LabeledValue, option: SelectOptionItem) => void;
  onClear?: () => void;
  onOpenChange?: (open: boolean) => void;
  onDropdownVisibleChange?: (open: boolean) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

interface RegisteredOption extends SelectOptionItem {
  _groupLabel?: JSX.Element;
}

interface SelectCollectionCtx {
  registerOption: (opt: RegisteredOption) => () => void;
  groupLabel?: JSX.Element;
}

const SelectCollectionContext = context<SelectCollectionCtx | null>(null);

export interface SelectOptionProps {
  value: RawValue;
  label?: JSX.Element;
  disabled?: boolean;
  title?: string;
  children?: JSX.Element;
}

export function SelectOption(props: SelectOptionProps): JSX.Element {
  const ctx = SelectCollectionContext();
  if (ctx) {
    const unregister = ctx.registerOption({
      value: props.value,
      label: props.label ?? props.children ?? String(props.value),
      disabled: props.disabled,
      title: props.title,
      _groupLabel: ctx.groupLabel,
    });
    cleanup(unregister);
  }
  return <View style={{ display: "none" }} />;
}

export interface SelectOptGroupProps {
  label?: JSX.Element;
  children?: JSX.Element;
}

export function SelectOptGroup(props: SelectOptGroupProps): JSX.Element {
  const parent = SelectCollectionContext();
  if (!parent) return <View style={{ display: "none" }} />;
  return (
    <SelectCollectionContext.Provider value={{ registerOption: parent.registerOption, groupLabel: props.label }}>
      {props.children}
    </SelectCollectionContext.Provider>
  );
}

function extractRawValue(v: RawValue | LabeledValue): RawValue {
  return typeof v === "object" && v !== null && "value" in v ? v.value : v;
}

function toTextLabel(label: JSX.Element | undefined, fallback: string): string {
  if (typeof label === "string" || typeof label === "number") return String(label);
  return fallback;
}

function SelectComponent(props: SelectProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  const compact = SpaceCompactContext();
  const compactId = genUid("select");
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
  const triggerRef = signal<ViewRef | null>(null);
  const triggerWidth = signal(180);
  const hovered = signal(false);
  const searchQuery = signal("");
  const childOptions = signal<RegisteredOption[]>([]);
  let searchInputRef: InputRef | null = null;
  let suppressNextTriggerPress = false;

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen ?? false,
    onChange: (next) => {
      props.onOpenChange?.(next);
      props.onDropdownVisibleChange?.(next);
      if (!next) {
        searchQuery.set("");
        props.onBlur?.();
        formCtx.onFieldBlur?.();
      } else {
        props.onFocus?.();
      }
    },
  });

  const isMulti = () => props.mode === "multiple" || props.mode === "tags";
  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());

  const [val, setVal] = useMergedState<SelectValue>(undefined, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        if (isMulti()) return Array.isArray(fv) ? (fv as SelectValue) : [];
        return fv as SelectValue;
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue,
  });

  const isTags = () => props.mode === "tags";
  const isDisabled = () => Boolean(props.disabled ?? cfg.componentDisabled());
  const effectiveSize = () => normalizeSize(props.size ?? compact?.compactSize() ?? cfg.componentSize());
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
  const sem = () => resolveSemantic(props, props.classes, props.styles);

  const labelKey = () => props.fieldNames?.label ?? "label";
  const valueKey = () => props.fieldNames?.value ?? "value";
  const optionsKey = () => props.fieldNames?.options ?? "options";

  const metrics = () => {
    const t = token();
    const s = effectiveSize();
    const multi = isMulti();
    if (s === "small") return { minHeight: t.controlHeightSM, paddingH: multi ? 4 : 7, fontSize: t.fontSize, radius: t.borderRadiusSM, tagH: 18 };
    if (s === "large") return { minHeight: t.controlHeightLG, paddingH: multi ? 4 : 11, fontSize: t.fontSizeLG, radius: t.borderRadiusLG, tagH: 26 };
    return { minHeight: t.controlHeight, paddingH: multi ? 4 : 11, fontSize: t.fontSize, radius: t.borderRadius, tagH: 22 };
  };

  interface FlatRow {
    kind: "group" | "option";
    key: string;
    label?: JSX.Element;
    option?: SelectOptionItem;
    optValue?: RawValue;
    optIndex?: number;
  }

  const allNormalizedOptions = (): SelectOptionItem[] => {
    if (props.options !== undefined) {
      const lKey = labelKey();
      const vKey = valueKey();
      const oKey = optionsKey();
      return props.options.map((raw) => {
        const sub = raw[oKey] as SelectOptionItem[] | undefined;
        if (Array.isArray(sub)) {
          return {
            ...raw,
            label: raw[lKey] as JSX.Element,
            options: sub.map((s) => ({
              ...s,
              label: s[lKey] as JSX.Element,
              value: s[vKey] as RawValue,
            })),
          };
        }
        return {
          ...raw,
          label: raw[lKey] as JSX.Element,
          value: raw[vKey] as RawValue,
        };
      });
    }
    return childOptions();
  };

  const flatOptionMap = (): Map<RawValue, SelectOptionItem> => {
    const map = new Map<RawValue, SelectOptionItem>();
    for (const item of allNormalizedOptions()) {
      if (Array.isArray(item.options)) {
        for (const sub of item.options) {
          if (sub.value !== undefined) map.set(sub.value, sub);
        }
      } else if (item.value !== undefined) {
        map.set(item.value, item);
      }
    }
    return map;
  };

  const selectedList = (): LabeledValue[] => {
    const cur = val();
    if (cur === undefined || cur === null) return [];
    const arr = Array.isArray(cur) ? cur : [cur];
    const map = flatOptionMap();
    return arr.map((item) => {
      if (typeof item === "object" && item !== null && "value" in item) {
        return item as LabeledValue;
      }
      const found = map.get(item as RawValue);
      return {
        value: item as RawValue,
        label: found?.label ?? String(item),
      };
    });
  };

  const selectedValues = (): RawValue[] => selectedList().map((i) => i.value);

  const matchesFilter = (opt: SelectOptionItem, q: string): boolean => {
    if (!q) return true;
    if (props.filterOption === false) return true;
    if (typeof props.filterOption === "function") return props.filterOption(q, opt);
    const labelStr = toTextLabel(opt.label, String(opt.value ?? "")).toLowerCase();
    const valStr = String(opt.value ?? "").toLowerCase();
    const lowerQ = q.toLowerCase();
    return labelStr.includes(lowerQ) || valStr.includes(lowerQ);
  };

  const displayRows = (): FlatRow[] => {
    const q = searchQuery().trim();
    const rows: FlatRow[] = [];
    let optIdx = 0;

    if (props.options !== undefined) {
      for (const item of allNormalizedOptions()) {
        if (Array.isArray(item.options)) {
          const matched = item.options.filter((sub) => matchesFilter(sub, q));
          if (matched.length > 0) {
            rows.push({ kind: "group", key: `g-${String(item.label ?? optIdx)}`, label: item.label });
            for (const sub of matched) {
              rows.push({
                kind: "option",
                key: `o-${String(sub.value)}`,
                label: sub.label,
                option: sub,
                optValue: sub.value,
                optIndex: optIdx++,
              });
            }
          }
        } else if (matchesFilter(item, q)) {
          rows.push({
            kind: "option",
            key: `o-${String(item.value)}`,
            label: item.label,
            option: item,
            optValue: item.value,
            optIndex: optIdx++,
          });
        }
      }
    } else {
      let lastGroup: JSX.Element | undefined;
      for (const item of childOptions()) {
        if (!matchesFilter(item, q)) continue;
        if (item._groupLabel !== undefined && item._groupLabel !== lastGroup) {
          lastGroup = item._groupLabel;
          rows.push({ kind: "group", key: `cg-${optIdx}`, label: item._groupLabel });
        }
        rows.push({
          kind: "option",
          key: `co-${String(item.value)}`,
          label: item.label,
          option: item,
          optValue: item.value,
          optIndex: optIdx++,
        });
      }
    }

    if (isTags() && q && !rows.some((r) => r.kind === "option" && String(r.optValue) === q)) {
      const tagOpt: SelectOptionItem = { value: q, label: q };
      rows.unshift({ kind: "option", key: `tag-${q}`, label: q, option: tagOpt, optValue: q, optIndex: -1 });
    }
    return rows;
  };

  const emitChange = (nextList: LabeledValue[]) => {
    const map = flatOptionMap();
    if (isMulti()) {
      const outVal: SelectValue = props.labelInValue ? nextList : nextList.map((i) => i.value);
      const outOpts = nextList.map((i) => map.get(i.value) ?? { value: i.value, label: i.label });
      if (!isFormBound()) setVal(outVal);
      props.onChange?.(outVal, outOpts);
      formCtx.onFieldChange?.(outVal);
    } else {
      const single = nextList[0];
      const outVal: SelectValue = single ? (props.labelInValue ? single : single.value) : undefined;
      const outOpt = single ? (map.get(single.value) ?? { value: single.value, label: single.label }) : undefined;
      if (!isFormBound()) setVal(outVal);
      props.onChange?.(outVal, outOpt);
      formCtx.onFieldChange?.(outVal);
    }
  };

  const handleToggleOption = (opt: SelectOptionItem) => {
    if (isDisabled() || opt.disabled || opt.value === undefined) return;
    const rawV = opt.value;
    const lv: LabeledValue = { value: rawV, label: opt.label ?? String(rawV) };
    const emitPayload = props.labelInValue ? lv : rawV;

    if (isMulti()) {
      const cur = selectedList();
      const exists = cur.some((i) => i.value === rawV);
      if (exists) {
        emitChange(cur.filter((i) => i.value !== rawV));
        props.onDeselect?.(emitPayload, opt);
      } else {
        emitChange([...cur, lv]);
        props.onSelect?.(emitPayload, opt);
      }
      searchQuery.set("");
    } else {
      emitChange([lv]);
      props.onSelect?.(emitPayload, opt);
      setOpen(false);
    }
  };

  const handleRemoveTag = (rawV: RawValue) => {
    if (isDisabled()) return;
    const cur = selectedList();
    const target = cur.find((i) => i.value === rawV);
    const next = cur.filter((i) => i.value !== rawV);
    emitChange(next);
    if (target) {
      props.onDeselect?.(props.labelInValue ? target : rawV, flatOptionMap().get(rawV) ?? { value: rawV, label: target.label });
    }
  };

  const handleClear = () => {
    if (isDisabled()) return;
    if (!isFormBound()) setVal(isMulti() ? [] : undefined);
    searchQuery.set("");
    props.onChange?.(isMulti() ? [] : undefined, isMulti() ? [] : undefined);
    props.onClear?.();
    formCtx.onFieldChange?.(isMulti() ? [] : undefined);
  };

  const boxStyle = (): ViewStyle => {
    const t = token();
    const m = metrics();
    const v = effectiveVariant();
    const st = effectiveStatus();
    const disabled = isDisabled();
    const statusBorder = st === "error" ? t.colorError : st === "warning" ? t.colorWarning : undefined;
    const statusOutline = st === "error" ? t.colorErrorOutline : st === "warning" ? t.colorWarningOutline : alphaColor(t.colorPrimary, 0.14);

    if (v === "borderless") return { backgroundColor: "transparent", borderWidth: 0, borderRadius: 0 };
    if (v === "underlined") {
      return {
        backgroundColor: disabled ? t.colorBgContainerDisabled : t.colorBgContainer,
        borderWidth: 0,
        borderBottomWidth: t.lineWidth,
        borderBottomColor: disabled ? t.colorBorderDisabled : open() ? (statusBorder ?? t.colorPrimary) : hovered() ? (statusBorder ?? t.colorPrimaryHover) : (statusBorder ?? t.colorBorder),
        borderRadius: 0,
      };
    }
    if (v === "filled") {
      return {
        backgroundColor: disabled ? t.colorBgContainerDisabled : open() ? t.colorBgContainer : hovered() ? t.colorFillSecondary : (st === "error" ? t.colorErrorBg : st === "warning" ? t.colorWarningBg : t.colorFillTertiary),
        borderWidth: t.lineWidth,
        borderColor: open() ? (statusBorder ?? t.colorPrimary) : "transparent",
        borderRadius: m.radius,
      };
    }
    return {
      backgroundColor: disabled ? t.colorBgContainerDisabled : t.colorBgContainer,
      borderWidth: t.lineWidth,
      borderColor: disabled ? t.colorBorderDisabled : open() ? (statusBorder ?? t.colorPrimary) : hovered() ? (statusBorder ?? t.colorPrimaryHover) : (statusBorder ?? t.colorBorder),
      borderRadius: m.radius,
      boxShadow: open() && !disabled && t.focusOutline ? `0 0 0 ${t.controlOutlineWidth}px ${statusOutline}` : undefined,
    };
  };

  const visibleTags = (): LabeledValue[] => {
    const list = selectedList();
    if (typeof props.maxTagCount === "number" && props.maxTagCount >= 0) {
      return list.slice(0, props.maxTagCount);
    }
    return list;
  };

  const omittedTags = (): LabeledValue[] => {
    const list = selectedList();
    if (typeof props.maxTagCount === "number" && props.maxTagCount >= 0 && list.length > props.maxTagCount) {
      return list.slice(props.maxTagCount);
    }
    return [];
  };

  const popupWidth = (): number | undefined => {
    if (typeof props.popupMatchSelectWidth === "number") return props.popupMatchSelectWidth;
    if (props.popupMatchSelectWidth === false) return undefined;
    return triggerWidth();
  };

  const registerOption = (opt: RegisteredOption) => {
    childOptions.update((prev) => [...prev, opt]);
    return () => {
      childOptions.update((prev) => prev.filter((item) => item !== opt));
    };
  };

  const hasValue = () => selectedList().length > 0;
  const showClear = () => Boolean(props.allowClear) && !isDisabled() && hasValue();
  const canSearch = () => Boolean(props.showSearch || isTags());

  const renderMenu = (): JSX.Element => {
    const t = token();
    const rows = displayRows();
    const listEl = (
      <Scroll style={{ maxHeight: 256 }}>
        <If
          when={rows.length > 0}
          else={
            <View style={{ paddingVertical: 20, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" }}>
              {renderNode(props.notFoundContent ?? locale().Empty.description, {
                fontSize: t.fontSize,
                color: t.colorTextDescription,
              })}
            </View>
          }
        >
          <View style={{ padding: 4, gap: 2 }}>
            <Each of={rows} key="index">
              {(row) => {
                const isGroup = () => row().kind === "group";
                const opt = () => row().option;
                const isSelected = () => row().optValue !== undefined && selectedValues().includes(row().optValue!);
                const isOptDisabled = () => Boolean(opt()?.disabled);

                return (
                  <If
                    when={isGroup()}
                    else={
                      <View
                        role="option"
                        accessibilityState={{ selected: isSelected(), disabled: isOptDisabled() }}
                        hoverStyle={!isOptDisabled() ? { backgroundColor: isSelected() ? t.controlItemBgActiveHover : t.controlItemBgHover } : undefined}
                        onPress={() => {
                          const o = opt();
                          if (o) handleToggleOption(o);
                        }}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          minHeight: 32,
                          paddingHorizontal: 12,
                          paddingVertical: 5,
                          borderRadius: t.borderRadiusSM,
                          backgroundColor: isSelected() ? t.controlItemBgActive : "transparent",
                          cursor: isOptDisabled() ? "not-allowed" : "pointer",
                          gap: 8,
                        }}
                      >
                        <View style={{ flex: 1, minWidth: 0 }}>
                          {props.optionRender && opt()
                            ? renderNode(props.optionRender({ option: opt()!, index: row().optIndex ?? 0 }), {
                                fontSize: t.fontSize,
                                color: isOptDisabled() ? t.colorTextDisabled : t.colorText,
                              })
                            : renderNode(row().label, {
                                fontSize: t.fontSize,
                                fontWeight: isSelected() ? 600 : 400,
                                color: isOptDisabled() ? t.colorTextDisabled : t.colorText,
                              })}
                        </View>
                        <If when={isMulti() && isSelected()}>
                          <Icon name="check" size={14} color={t.colorPrimary} strokeWidth={2.2} />
                        </If>
                      </View>
                    }
                  >
                    <View style={{ paddingHorizontal: 12, paddingTop: 6, paddingBottom: 4 }}>
                      {renderNode(row().label, { fontSize: t.fontSizeSM, color: t.colorTextDescription })}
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
    return renderer ? renderer(listEl) : listEl;
  };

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

  const compactOuterStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    if (!p) return undefined;
    const v = effectiveVariant();
    const bw = v === "borderless" || v === "underlined" ? 0 : token().lineWidth;
    const zIndex = open() ? 2 : hovered() ? 1 : undefined;
    if (compact?.compactDirection() === "vertical") {
      return { marginTop: p.isFirst ? 0 : -bw, zIndex };
    }
    return { marginLeft: p.isFirst ? 0 : -bw, zIndex };
  };

  return (
    <View style={mergeStyles({ position: "relative" }, compactOuterStyle())}>
      {/* Collect declarative <Select.Option> / <Select.OptGroup> children when options prop is omitted */}
      <If when={props.options === undefined && props.children !== undefined}>
        <SelectCollectionContext.Provider value={{ registerOption }}>
          <View style={{ display: "none" }}>{props.children}</View>
        </SelectCollectionContext.Provider>
      </If>

      <View
        ref={(n) => triggerRef.set(n)}
        role="combobox"
        accessibilityState={{ expanded: open(), disabled: isDisabled() }}
        class={cx(props.class ?? props.rootClass, sem().classes.root)}
        onLayout={(e) => {
          if (e.bounds.size.width > 0) triggerWidth.set(e.bounds.size.width);
        }}
        onMouseEnter={() => { if (!isDisabled()) hovered.set(true); }}
        onMouseLeave={() => hovered.set(false)}
        onPress={() => {
          if (suppressNextTriggerPress) {
            suppressNextTriggerPress = false;
            return;
          }
          if (isDisabled()) return;
          if (open() && canSearch()) {
            queueMicrotask(() => searchInputRef?.focus());
            return;
          }
          setOpen(!open());
          if (canSearch()) {
            queueMicrotask(() => searchInputRef?.focus());
          }
        }}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            minHeight: metrics().minHeight,
            paddingHorizontal: metrics().paddingH,
            paddingVertical: isMulti() && hasValue() ? 2 : 0,
            gap: 6,
            cursor: isDisabled() ? "not-allowed" : "pointer",
            transitionProperty: "all",
            transitionDuration: 150,
          },
          boxStyle(),
          compactRadiusStyle(),
          props.style,
          sem().styles.root,
        )}
      >
        <If when={props.prefix !== undefined}>
          <View class={sem().classes.prefix} style={mergeStyles({ flexShrink: 0 }, sem().styles.prefix)}>
            {renderNode(props.prefix, { fontSize: metrics().fontSize, color: token().colorText })}
          </View>
        </If>

        <View
          class={sem().classes.content}
          style={mergeStyles(
            {
              flex: 1,
              minWidth: 0,
              flexDirection: "row",
              flexWrap: isMulti() ? "wrap" : "nowrap",
              alignItems: "center",
              gap: 4,
            },
            sem().styles.content,
          )}
        >
          <If
            when={isMulti()}
            else={
              <If
                when={canSearch() && open()}
                else={
                  <If
                    when={hasValue()}
                    else={
                      <View class={sem().classes.placeholder} style={{ flexShrink: 1 }}>
                        {renderNode(props.placeholder ?? locale().global.placeholder, mergeStyles({ fontSize: metrics().fontSize, color: token().colorTextPlaceholder }, sem().styles.placeholder))}
                      </View>
                    }
                  >
                    {renderNode(selectedList()[0]?.label, {
                      fontSize: metrics().fontSize,
                      color: isDisabled() ? token().colorTextDisabled : token().colorText,
                      numberOfLines: 1,
                    })}
                  </If>
                }
              >
                <BaseInput
                  ref={(n) => { searchInputRef = n; }}
                  class={sem().classes.input}
                  value={searchQuery()}
                  placeholder={hasValue() ? toTextLabel(selectedList()[0]?.label, String(extractRawValue(selectedList()[0]!))) : (typeof props.placeholder === "string" ? props.placeholder : locale().global.placeholder)}
                  onChange={(e) => {
                    searchQuery.set(e.value);
                    props.onSearch?.(e.value);
                  }}
                  style={mergeStyles<InputStyle>(
                    {
                      flex: 1,
                      minWidth: 40,
                      height: Math.max(18, metrics().minHeight - 6),
                      paddingHorizontal: 0,
                      paddingVertical: 0,
                      borderWidth: 0,
                      backgroundColor: "transparent",
                      fontSize: metrics().fontSize,
                      color: token().colorText,
                      placeholderColor: token().colorTextPlaceholder,
                    },
                    sem().styles.input,
                  )}
                />
              </If>
            }
          >
            <Each of={visibleTags()} key="index">
              {(item) => (
                <View
                  class={sem().classes.item}
                  style={mergeStyles(
                    {
                      flexDirection: "row",
                      alignItems: "center",
                      height: metrics().tagH,
                      paddingHorizontal: 6,
                      gap: 4,
                      borderRadius: token().borderRadiusSM,
                      backgroundColor: token().colorFillSecondary,
                    },
                    sem().styles.item,
                  )}
                >
                  <View class={sem().classes.itemContent}>
                    {renderNode(item().label, mergeStyles({ fontSize: token().fontSizeSM, color: isDisabled() ? token().colorTextDisabled : token().colorText }, sem().styles.itemContent))}
                  </View>
                  <If when={!isDisabled()}>
                    <View
                      class={sem().classes.itemRemove}
                      onPress={() => handleRemoveTag(item().value)}
                      style={mergeStyles({ cursor: "pointer", alignItems: "center", justifyContent: "center" }, sem().styles.itemRemove)}
                    >
                      <Icon name="close" size={10} color={token().colorIcon} />
                    </View>
                  </If>
                </View>
              )}
            </Each>

            <If when={omittedTags().length > 0}>
              <View
                style={{
                  height: metrics().tagH,
                  paddingHorizontal: 6,
                  borderRadius: token().borderRadiusSM,
                  backgroundColor: token().colorFillSecondary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {props.maxTagPlaceholder
                  ? renderNode(props.maxTagPlaceholder(omittedTags()), { fontSize: token().fontSizeSM, color: token().colorText })
                  : <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>{`+${omittedTags().length}...`}</Text>}
              </View>
            </If>

            <If when={canSearch() && open()}>
              <BaseInput
                ref={(n) => { searchInputRef = n; }}
                class={sem().classes.input}
                value={searchQuery()}
                placeholder={!hasValue() ? (typeof props.placeholder === "string" ? props.placeholder : "") : ""}
                onChange={(e) => {
                  searchQuery.set(e.value);
                  props.onSearch?.(e.value);
                }}
                onSubmit={(e) => {
                  if (isTags() && e.text.trim()) {
                    handleToggleOption({ value: e.text.trim(), label: e.text.trim() });
                  }
                }}
                style={mergeStyles(
                  {
                    flex: 1,
                    minWidth: 48,
                    height: metrics().tagH,
                    paddingHorizontal: 2,
                    paddingVertical: 0,
                    borderWidth: 0,
                    backgroundColor: "transparent",
                    fontSize: metrics().fontSize,
                    color: token().colorText,
                  },
                  sem().styles.input,
                )}
              />
            </If>

            <If when={!hasValue() && !(canSearch() && open())}>
              <View class={sem().classes.placeholder}>
                {renderNode(props.placeholder ?? locale().global.placeholder, mergeStyles({ fontSize: metrics().fontSize, color: token().colorTextPlaceholder }, sem().styles.placeholder))}
              </View>
            </If>
          </If>
        </View>

        <If when={showClear() && hovered()}>
          <View
            class={sem().classes.clear}
            role="button"
            accessibilityLabel="Clear"
            onPress={handleClear}
            style={mergeStyles({ flexShrink: 0, cursor: "pointer", alignItems: "center", justifyContent: "center" }, sem().styles.clear)}
          >
            {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
              ? renderNode(props.allowClear.clearIcon, { fontSize: 12, color: token().colorTextQuaternary })
              : <Icon name="close-circle-filled" size={14} color={token().colorTextQuaternary} />}
          </View>
        </If>

        <If when={props.showArrow !== false && !(showClear() && hovered()) && props.suffix !== null && props.suffixIcon !== null}>
          <View
            class={sem().classes.suffix}
            onPress={() => {
              if (isDisabled()) return;
              suppressNextTriggerPress = true;
              queueMicrotask(() => { suppressNextTriggerPress = false; });
              setOpen(!open());
            }}
            style={mergeStyles({ flexShrink: 0, alignItems: "center", justifyContent: "center", cursor: isDisabled() ? "not-allowed" : "pointer" }, sem().styles.suffix)}
          >
            {props.loading
              ? <Icon name="loading" spin size={13} color={token().colorTextQuaternary} />
              : props.suffix !== undefined
                ? renderNode(props.suffix, { color: token().colorTextQuaternary })
                : props.suffixIcon !== undefined
                  ? renderNode(props.suffixIcon, { color: token().colorTextQuaternary })
                  : <Icon name={canSearch() && open() ? "search" : "down"} size={13} color={token().colorTextQuaternary} />}
          </View>
        </If>
      </View>

      <PopupOverlay
        open={open()}
        anchor={triggerRef()}
        placement={props.placement ?? "bottomLeft"}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        style={{
          width: popupWidth(),
          minWidth: props.popupMatchSelectWidth === false ? 120 : undefined,
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          borderWidth: token().lineWidth,
          borderColor: token().colorBorderSecondary,
          boxShadow: token().boxShadowSecondary,
          overflow: "hidden",
        }}
      >
        {renderMenu()}
      </PopupOverlay>
    </View>
  );
}

export const Select = Object.assign(SelectComponent, {
  Option: SelectOption,
  OptGroup: SelectOptGroup,
});

export default Select;
