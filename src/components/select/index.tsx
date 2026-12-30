import { cleanup, computed, context, Scroll, signal, Text, View } from "nsh";
import type { InputRef, InputStyle, JSX, ViewRef, ViewStyle } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { VirtualList } from "../_components";
import { useMergedState } from "../_hooks";
import { getFieldBoxStyle, motionDuration, PopupOverlay, resolveControlStatus, resolveControlVariant } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { alphaColor, cx, escapeRegExp, mergeStyles } from "../_utils/style";
import { normalizeSize, useConfig, useLocale, type VariantType } from "../config-provider";
import { Empty } from "../empty";
import { useFormItemInputContext } from "../form/context";
import { Check, CloseCircleFilled, Close, Down, Loading, renderTintedNode, Search } from "../_icons";
import { getCompactRadiusStyle, useCompactItem } from "../space/context";
import { useToken } from "../../theme";
import type { RawValue, LabeledValue, SelectValue, SelectOptionItem, SelectSearchConfig, SelectProps, SelectOptionProps, SelectOptGroupProps } from "./types";

export type { RawValue, LabeledValue, SelectValue, SelectOptionItem, SelectFieldNames, SelectSearchConfig, SelectTagRenderProps, SelectSemanticName, SelectProps, SelectOptionProps, SelectOptGroupProps } from "./types";

interface RegisteredOption extends SelectOptionItem {
  _groupLabel?: JSX.Element;
}

interface SelectCollectionCtx {
  registerOption: (opt: RegisteredOption) => () => void;
  groupLabel?: JSX.Element;
}

const SelectCollectionContext = context<SelectCollectionCtx | null>(null);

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

function estimateTagWidth(label: JSX.Element): number {
  const txt = toTextLabel(label, "tag");
  let px = 0;
  for (const ch of txt) {
    px += ch.charCodeAt(0) > 127 ? 12 : 7;
  }
  // 8px left pad + 4px right pad + 4px gap + 10px close icon + 4px margin
  return Math.max(38, px + 30);
}

function SelectComponent(props: SelectProps): JSX.Element {
  const { token } = useToken();
  const cfg = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  const { compact, compactPos } = useCompactItem("select");
  if (formCtx.registerFeedbackHost) {
    const unregister = formCtx.registerFeedbackHost();
    cleanup(unregister);
  }
  const triggerRef = signal<ViewRef | null>(null);
  const triggerWidth = signal(180);
  const contentWidth = signal(0);
  const hovered = signal(false);
  const focused = signal(false);
  const clearHovered = signal(false);
  const activeIdx = signal(-1);
  const innerSearchQuery = signal("");
  const childOptions = signal<RegisteredOption[]>([]);
  let searchInputRef: InputRef | null = null;
  let suppressNextTriggerPress = false;

  const suppressTriggerOnce = () => {
    suppressNextTriggerPress = true;
    queueMicrotask(() => {
      suppressNextTriggerPress = false;
    });
  };

  const searchConfig = (): SelectSearchConfig =>
    typeof props.showSearch === "object" && props.showSearch ? props.showSearch : {};

  const searchQuery = () =>
    searchConfig().searchValue !== undefined ? searchConfig().searchValue! : innerSearchQuery();

  const updateSearch = (q: string) => {
    if (searchConfig().searchValue === undefined) {
      innerSearchQuery.set(q);
    }
    searchConfig().onSearch?.(q);
    props.onSearch?.(q);
  };

  const [open, setOpen] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen ?? false,
    onChange: (next) => {
      props.onOpenChange?.(next);
      props.onDropdownVisibleChange?.(next);
      if (!next) {
        activeIdx.set(-1);
        if (searchConfig().searchValue === undefined) innerSearchQuery.set("");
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
  const effectiveVariant = () => resolveControlVariant(props.variant, props.bordered, cfg.variant());
  const effectiveStatus = () => resolveControlStatus(props.status, formCtx.status());
  const sem = computed(() => resolveSemantic(props, props.classes, props.styles));

  const labelKey = () => props.fieldNames?.label ?? "label";
  const valueKey = () => props.fieldNames?.value ?? "value";
  const optionsKey = () => props.fieldNames?.options ?? "options";

  // Exact antdv-next dimensions: sm=24/tag16, mid=32/tag24, lg=40/tag32
  const metrics = () => {
    const t = token();
    const s = effectiveSize();
    const multi = isMulti();
    if (s === "small") {
      return {
        minHeight: t.controlHeightSM,
        paddingLeft: multi ? 3 : 7,
        paddingRight: 7,
        fontSize: t.fontSize,
        radius: t.borderRadiusSM,
        tagH: Math.max(14, t.controlHeightSM - 8),
        tagRadius: t.borderRadiusXS,
      };
    }
    if (s === "large") {
      return {
        minHeight: t.controlHeightLG,
        paddingLeft: multi ? 3 : 11,
        paddingRight: 11,
        fontSize: t.fontSizeLG,
        radius: t.borderRadiusLG,
        tagH: Math.max(18, t.controlHeightLG - 8),
        tagRadius: t.borderRadius,
      };
    }
    return {
      minHeight: t.controlHeight,
      paddingLeft: multi ? 3 : 11,
      paddingRight: 11,
      fontSize: t.fontSize,
      radius: t.borderRadius,
      tagH: Math.max(16, t.controlHeight - 8),
      tagRadius: t.borderRadiusSM,
    };
  };

  interface FlatRow {
    kind: "group" | "option";
    key: string;
    label?: JSX.Element;
    option?: SelectOptionItem;
    optValue?: RawValue;
    optIndex?: number;
  }

  const allNormalizedOptions = computed<SelectOptionItem[]>(() => {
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
  });

  const flatOptionMap = computed<Map<RawValue, SelectOptionItem>>(() => {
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
  });

  const selectedList = computed<LabeledValue[]>(() => {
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
  });

  const selectedValues = computed<RawValue[]>(() => selectedList().map((i) => i.value));
  const selectedValueSet = computed<Set<RawValue>>(() => new Set(selectedValues()));
  const tokenSeparatorRegex = computed<RegExp | null>(() => {
    const seps = props.tokenSeparators;
    if (!seps || seps.length === 0) return null;
    const escaped = seps.filter(Boolean).map(escapeRegExp).join("|");
    return escaped ? new RegExp(escaped) : null;
  });
  const maxCountReached = () =>
    isMulti() && props.maxCount !== undefined && selectedList().length >= props.maxCount;

  const matchesFilter = (opt: SelectOptionItem, q: string): boolean => {
    if (!q) return true;
    const filterFn = searchConfig().filterOption ?? props.filterOption;
    if (filterFn === false) return true;
    if (typeof filterFn === "function") return filterFn(q, opt);
    const lowerQ = q.toLowerCase();
    const filterProp = searchConfig().optionFilterProp ?? props.optionFilterProp;
    if (filterProp) {
      const keys = Array.isArray(filterProp) ? filterProp : [filterProp];
      return keys.some((k) => {
        const raw = k === "label" ? opt.label : opt[k];
        return toTextLabel(raw as JSX.Element, "").toLowerCase().includes(lowerQ);
      });
    }
    const labelStr = toTextLabel(opt.label, String(opt.value ?? "")).toLowerCase();
    const valStr = String(opt.value ?? "").toLowerCase();
    return labelStr.includes(lowerQ) || valStr.includes(lowerQ);
  };

  const displayRows = computed<FlatRow[]>(() => {
    const q = searchQuery().trim();
    const rows: FlatRow[] = [];
    const sorter = searchConfig().filterSort ?? props.filterSort;
    let optIdx = 0;

    if (props.options !== undefined) {
      const normalized = allNormalizedOptions();
      const sortedFlat =
        sorter && !normalized.some((it) => Array.isArray(it.options))
          ? [...normalized].sort((a, b) => sorter(a, b, { searchValue: q }))
          : normalized;
      for (const item of sortedFlat) {
        if (Array.isArray(item.options)) {
          const matched = item.options.filter((sub) => matchesFilter(sub, q));
          if (sorter) matched.sort((a, b) => sorter(a, b, { searchValue: q }));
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
      const filtered = childOptions().filter((item) => matchesFilter(item, q));
      const hasGroups = filtered.some((item) => item._groupLabel !== undefined);
      if (hasGroups) {
        const grouped: Array<{ label: JSX.Element | undefined; items: RegisteredOption[] }> = [];
        for (const item of filtered) {
          const prev = grouped[grouped.length - 1];
          if (prev && prev.label === item._groupLabel) {
            prev.items.push(item);
          } else {
            grouped.push({ label: item._groupLabel, items: [item] });
          }
        }
        for (const g of grouped) {
          if (sorter) g.items.sort((a, b) => sorter(a, b, { searchValue: q }));
          if (g.label !== undefined) {
            rows.push({ kind: "group", key: `cg-${optIdx}`, label: g.label });
          }
          for (const item of g.items) {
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
      } else {
        if (sorter) filtered.sort((a, b) => sorter(a, b, { searchValue: q }));
        for (const item of filtered) {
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
    }

    if (isTags() && q && !rows.some((r) => r.kind === "option" && String(r.optValue) === q)) {
      const tagOpt: SelectOptionItem = { value: q, label: q };
      rows.unshift({ kind: "option", key: `tag-${q}`, label: q, option: tagOpt, optValue: q, optIndex: 0 });
      let idx = 0;
      for (const r of rows) {
        if (r.kind === "option") r.optIndex = idx++;
      }
    }
    return rows;
  });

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
        if (maxCountReached()) return;
        emitChange([...cur, lv]);
        props.onSelect?.(emitPayload, opt);
      }
      if (searchConfig().searchValue === undefined) innerSearchQuery.set("");
    } else {
      emitChange([lv]);
      props.onSelect?.(emitPayload, opt);
      setOpen(false);
    }
  };

  const handleSearchInput = (raw: string) => {
    const seps = props.tokenSeparators;
    if (isMulti() && seps && seps.length > 0) {
      let lastSepEnd = -1;
      let lastSepStart = -1;
      for (const sep of seps) {
        if (!sep) continue;
        const idx = raw.lastIndexOf(sep);
        if (idx > lastSepStart) {
          lastSepStart = idx;
          lastSepEnd = idx + sep.length;
        }
      }
      if (lastSepStart !== -1) {
        const sepRe = tokenSeparatorRegex();
        const committed = (sepRe ? raw.slice(0, lastSepStart).split(sepRe) : [raw.slice(0, lastSepStart)])
          .map((p) => p.trim())
          .filter(Boolean);
        const remainder = raw.slice(lastSepEnd);
        const cur = selectedList().slice();
        const curKeys = new Set(cur.map((i) => String(i.value)));
        const map = flatOptionMap();
        let labelMap: Map<string, SelectOptionItem> | undefined;
        let changed = false;
        for (const part of committed) {
          if (props.maxCount !== undefined && cur.length >= props.maxCount) break;
          if (curKeys.has(part)) continue;
          if (isTags()) {
            cur.push({ value: part, label: part });
            curKeys.add(part);
            changed = true;
          } else {
            if (!labelMap) {
              labelMap = new Map();
              for (const o of map.values()) {
                const sv = String(o.value);
                if (!labelMap.has(sv)) labelMap.set(sv, o);
                const tl = toTextLabel(o.label, "");
                if (tl && !labelMap.has(tl)) labelMap.set(tl, o);
              }
            }
            const match = labelMap.get(part);
            if (match && match.value !== undefined && !match.disabled) {
              const matchKey = String(match.value);
              if (!curKeys.has(matchKey)) {
                cur.push({ value: match.value, label: match.label ?? matchKey });
                curKeys.add(matchKey);
                changed = true;
              }
            }
          }
        }
        if (changed) emitChange(cur);
        updateSearch(remainder);
        return;
      }
    }
    updateSearch(raw);
  };

  const handleRemoveTag = (rawV: RawValue) => {
    if (isDisabled()) return;
    suppressTriggerOnce();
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
    suppressTriggerOnce();
    if (!isFormBound()) setVal(isMulti() ? [] : undefined);
    if (searchConfig().searchValue === undefined) innerSearchQuery.set("");
    props.onChange?.(isMulti() ? [] : undefined, isMulti() ? [] : undefined);
    props.onClear?.();
    formCtx.onFieldChange?.(isMulti() ? [] : undefined);
  };

  const boxStyle = (): ViewStyle => {
    const t = token();
    return getFieldBoxStyle(
      effectiveVariant(),
      effectiveStatus(),
      open() || focused(),
      hovered(),
      isDisabled(),
      metrics().radius,
      t,
      { simple: true, primaryOutline: alphaColor(t.colorPrimary, 0.1) },
    );
  };

  let lastSearchEnterTs = 0;
  const handleSearchEnter = (fromSubmitText?: string) => {
    const now = performance.now();
    if (now - lastSearchEnterTs < 30) return;
    lastSearchEnterTs = now;
    if (fromSubmitText !== undefined && isTags() && fromSubmitText.trim()) {
      const trimmed = fromSubmitText.trim();
      if (!selectedValueSet().has(trimmed)) {
        handleToggleOption({ value: trimmed, label: trimmed });
      } else {
        handleSearchInput("");
      }
      return;
    }
    handleTriggerKeyDown({ key: "Enter" }, false);
  };

  const responsiveTagLimit = computed<number | null>(() => {
    const list = selectedList();
    if (props.maxTagCount === "responsive") {
      const avail = contentWidth();
      if (avail <= 0 || list.length <= 1) return list.length;
      const reserve = 52;
      let used = 0;
      let fit = 0;
      for (const item of list) {
        const w = estimateTagWidth(item.label) + 4;
        if (fit > 0 && used + w > avail - reserve) break;
        used += w;
        fit += 1;
      }
      return Math.max(1, fit);
    }
    if (typeof props.maxTagCount === "number" && props.maxTagCount >= 0) {
      return props.maxTagCount;
    }
    return null;
  });

  const visibleTags = computed<LabeledValue[]>(() => {
    const list = selectedList();
    const limit = responsiveTagLimit();
    return limit !== null ? list.slice(0, limit) : list;
  });

  const omittedTags = computed<LabeledValue[]>(() => {
    const list = selectedList();
    const limit = responsiveTagLimit();
    if (limit !== null && list.length > limit) {
      return list.slice(limit);
    }
    return [];
  });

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
  const clearVisible = () => showClear() && (hovered() || open());
  const canSearch = () => (props.showSearch === false ? false : Boolean(props.showSearch || isMulti()));
  const showFeedbackIcon = () => formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon);

  const renderMenu = (): JSX.Element => {
    const t = token();
    const rows = displayRows();
    const maxListH = props.listHeight ?? 256;
    const itemH = props.listItemHeight ?? 32;
    const shouldVirtualize = props.virtual === true || (props.virtual !== false && rows.length > 50);

    const renderRowItem = (row: () => FlatRow) => {
      const isGroup = () => row().kind === "group";
      const opt = () => row().option;
      const isSelected = () => row().optValue !== undefined && selectedValueSet().has(row().optValue!);
      const isKeyboardActive = () => row().optIndex !== undefined && row().optIndex === activeIdx();
      const isOptDisabled = () =>
        Boolean(opt()?.disabled) || (maxCountReached() && !isSelected());

      return (
        <If
          when={isGroup()}
          else={
            <View
              role="option"
              disabled={isOptDisabled()}
              accessibilityState={{ selected: isSelected(), disabled: isOptDisabled() }}
              hoverStyle={!isOptDisabled() ? { backgroundColor: isSelected() ? t.controlItemBgActiveHover : t.controlItemBgHover } : undefined}
              onPress={() => {
                const o = opt();
                if (o && !isOptDisabled()) handleToggleOption(o);
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                minHeight: itemH,
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: t.borderRadiusSM,
                backgroundColor: isSelected()
                  ? (isOptDisabled() ? t.colorFillTertiary : t.controlItemBgActive)
                  : isKeyboardActive()
                    ? t.controlItemBgHover
                    : "transparent",
                cursor: isOptDisabled() ? "not-allowed" : "pointer",
                gap: 8,
                transitionProperty: "background-color",
                transitionDuration: 300,
                transitionTimingFunction: "ease",
              }}
            >
              <View style={{ flex: 1, minWidth: 0 }}>
                {props.optionRender && opt()
                  ? renderTintedNode(props.optionRender({ option: opt()!, index: row().optIndex ?? 0 }), () => (isOptDisabled() ? t.colorTextDisabled : t.colorText), {
                      fontSize: t.fontSize,
                      color: isOptDisabled() ? t.colorTextDisabled : t.colorText,
                    })
                  : renderTintedNode(row().label, () => (isOptDisabled() ? t.colorTextDisabled : t.colorText), {
                      fontSize: t.fontSize,
                      lineHeight: Math.round(t.fontSize * t.lineHeight),
                      fontWeight: isSelected() ? 600 : 400,
                      color: isOptDisabled() ? t.colorTextDisabled : t.colorText,
                    })}
              </View>
              <If when={isMulti() && isSelected()}>
                <Check size={12} color={t.colorPrimary} strokeWidth={2.2} />
              </If>
            </View>
          }
        >
          <View style={{ paddingHorizontal: 12, paddingTop: 6, paddingBottom: 4 }}>
            {renderNode(row().label, { fontSize: t.fontSizeSM, color: t.colorTextDescription })}
          </View>
        </If>
      );
    };

    const emptyNode = () => (
      <View style={{ paddingVertical: 8, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" }}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={props.notFoundContent ?? locale().Empty.description}
          style={{ paddingVertical: 8, paddingHorizontal: 0 }}
        />
      </View>
    );

    const listEl = shouldVirtualize ? (
      <VirtualList<FlatRow>
        mode="window"
        items={rows}
        keyExtractor={(r, i) => `${r.key}-${i}`}
        maxHeight={maxListH}
        estimatedItemSize={itemH}
        empty={emptyNode}
        contentStyle={{ padding: 4 }}
      >
        {(row) => renderRowItem(row)}
      </VirtualList>
    ) : (
      <Scroll style={{ maxHeight: maxListH }}>
        <If when={rows.length > 0} else={emptyNode()}>
          <View style={{ padding: 4 }}>
            <Each of={rows} key="index">
              {(row) => renderRowItem(row)}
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
    return p ? getCompactRadiusStyle(metrics().radius, p, compact?.compactDirection() === "vertical", 0, cfg.direction() === "rtl") : undefined;
  };

  const compactOuterStyle = (): ViewStyle | undefined => {
    const p = compactPos();
    if (!p) return undefined;
    const v = effectiveVariant();
    const bw = v === "borderless" || v === "underlined" ? 0 : token().lineWidth;
    const z = open() ? 2 : hovered() ? 1 : undefined;
    const base: ViewStyle = compact?.compactDirection() === "vertical"
      ? { marginTop: p.isFirst ? 0 : -bw }
      : cfg.direction() === "rtl"
        ? { marginRight: p.isFirst ? 0 : -bw }
        : { marginLeft: p.isFirst ? 0 : -bw };
    if (z !== undefined) base.zIndex = z;
    return base;
  };

  const renderSingleSelected = () => {
    const cur = selectedList()[0];
    if (!cur) return null;
    const content = props.labelRender ? props.labelRender(cur) : cur.label;
    return (
      <View
        style={{
          flexShrink: 1,
          minWidth: 0,
          opacity: open() && !canSearch() ? 0.25 : 1,
          transitionProperty: "opacity",
          transitionDuration: motionDuration(token(), 200),
          transitionTimingFunction: "cubic-bezier(0.645, 0.045, 0.355, 1)",
        }}
      >
        {renderNode(content, {
          fontSize: metrics().fontSize,
          lineHeight: Math.round(metrics().fontSize * token().lineHeight),
          color: isDisabled() ? token().colorTextDisabled : token().colorText,
          numberOfLines: 1,
        })}
      </View>
    );
  };

  const renderTagItem = (item: LabeledValue) => {
    const optDisabled = Boolean(flatOptionMap().get(item.value)?.disabled);
    const tagDisabled = isDisabled() || optDisabled;
    const closable = !tagDisabled;
    if (props.tagRender) {
      return props.tagRender({
        label: item.label,
        value: item.value,
        disabled: tagDisabled,
        closable,
        onClose: () => handleRemoveTag(item.value),
      });
    }
    const isFilled = effectiveVariant() === "filled";
    return (
      <View
        class={sem().classes.item}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            height: metrics().tagH,
            paddingLeft: 8,
            paddingRight: closable ? 4 : 8,
            gap: 4,
            borderRadius: metrics().tagRadius,
            backgroundColor: isFilled ? token().colorBgContainer : token().colorFillSecondary,
            borderWidth: isFilled ? token().lineWidth : 0,
            borderColor: isFilled ? token().colorSplit : "transparent",
            transitionProperty: "colors",
            transitionDuration: motionDuration(token(), 300),
          },
          sem().styles.item,
        )}
      >
        <View class={sem().classes.itemContent}>
          {renderNode(item.label, mergeStyles({ fontSize: effectiveSize() === "small" ? token().fontSizeSM : token().fontSize, color: tagDisabled ? token().colorTextDisabled : token().colorText }, sem().styles.itemContent))}
        </View>
        <If when={closable}>
          <View
            class={sem().classes.itemRemove}
            accessibilityLabel="Remove"
            hoverStyle={{ opacity: 0.9 }}
            onPress={() => handleRemoveTag(item.value)}
            style={mergeStyles({ cursor: "pointer", alignItems: "center", justifyContent: "center" }, sem().styles.itemRemove)}
          >
            <Close size={10} color={token().colorIcon} strokeWidth={2.2} />
          </View>
        </If>
      </View>
    );
  };

  const handleTriggerKeyDown = (e: { key: string }, fromTrigger = true) => {
    if (isDisabled()) return;
    if (e.key === "Escape" && open()) {
      setOpen(false);
      return;
    }
    if (e.key === "Backspace" && isMulti() && !searchQuery() && selectedList().length > 0) {
      const list = selectedList();
      const map = flatOptionMap();
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (!map.get(list[i]!.value)?.disabled) {
          handleRemoveTag(list[i]!.value);
          break;
        }
      }
      return;
    }
    const opts = displayRows().filter(
      (r) =>
        r.kind === "option" &&
        r.option &&
        !r.option.disabled &&
        !(maxCountReached() && r.optValue !== undefined && !selectedValueSet().has(r.optValue)),
    );
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!open()) {
        setOpen(true);
        return;
      }
      if (!opts.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      const curPos = opts.findIndex((r) => r.optIndex === activeIdx());
      const nextPos = curPos < 0 ? (step === 1 ? 0 : opts.length - 1) : (curPos + step + opts.length) % opts.length;
      activeIdx.set(opts[nextPos]?.optIndex ?? -1);
    } else if (e.key === "Enter") {
      if (!open()) {
        if (!fromTrigger) setOpen(true);
      } else {
        const hit =
          opts.find((r) => r.optIndex === activeIdx()) ??
          (props.defaultActiveFirstOption !== false ? opts[0] : undefined);
        if (hit?.option) {
          if (fromTrigger) suppressTriggerOnce();
          handleToggleOption(hit.option);
        }
      }
    }
  };

  return (
    <View style={mergeStyles({ position: "relative" }, compactOuterStyle(), props.style)}>
      {/* Collect declarative <Select.Option> / <Select.OptGroup> children when options prop is omitted */}
      <If when={props.options === undefined && props.children !== undefined}>
        <SelectCollectionContext.Provider value={{ registerOption }}>
          <View style={{ display: "none" }}>{props.children}</View>
        </SelectCollectionContext.Provider>
      </If>

      <View
        ref={(n) => triggerRef.set(n)}
        role="combobox"
        focusable={!isDisabled()}
        onFocus={() => focused.set(true)}
        onBlur={() => {
          focused.set(false);
          props.onBlur?.();
          formCtx.onFieldBlur?.();
        }}
        onKeyDown={handleTriggerKeyDown}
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
          if (open() && Boolean(props.showSearch)) {
            queueMicrotask(() => searchInputRef?.focus());
            return;
          }
          setOpen(!open());
          if (canSearch() && !open()) {
            return;
          }
          if (canSearch()) {
            queueMicrotask(() => searchInputRef?.focus());
          }
        }}
        style={mergeStyles(
          {
            flexDirection: "row",
            alignItems: "center",
            minHeight: metrics().minHeight,
            paddingLeft: metrics().paddingLeft,
            paddingRight: metrics().paddingRight,
            paddingVertical: isMulti() ? 1 : 0,
            gap: 6,
            cursor: isDisabled() ? "not-allowed" : "pointer",
            transitionProperty: "colors",
            transitionDuration: motionDuration(token(), 300),
          },
          boxStyle(),
          compactRadiusStyle(),
          sem().styles.root,
        )}
      >
        <If when={props.prefix !== undefined}>
          <View class={sem().classes.prefix} style={mergeStyles({ flexShrink: 0 }, sem().styles.prefix)}>
            {renderTintedNode(props.prefix, () => token().colorText, { fontSize: metrics().fontSize, color: token().colorText })}
          </View>
        </If>

        <View
          class={sem().classes.content}
          onLayout={(e) => {
            if (e.bounds.size.width > 0) contentWidth.set(e.bounds.size.width);
          }}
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
                    {renderSingleSelected}
                  </If>
                }
              >
                <BaseInput
                  ref={(n) => { searchInputRef = n; }}
                  class={sem().classes.input}
                  value={searchQuery()}
                  placeholder={hasValue() ? toTextLabel(selectedList()[0]?.label, String(extractRawValue(selectedList()[0]!))) : (typeof props.placeholder === "string" ? props.placeholder : locale().global.placeholder)}
                  onChange={(e) => handleSearchInput(e.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") handleSearchEnter();
                    else handleTriggerKeyDown(e, false);
                  }}
                  onSubmit={() => handleSearchEnter()}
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
            <Each of={visibleTags()} key={(item) => String(item.value)}>
              {(item) => renderTagItem(item())}
            </Each>

            <If when={omittedTags().length > 0}>
              <View
                style={{
                  height: metrics().tagH,
                  paddingHorizontal: 8,
                  borderRadius: metrics().tagRadius,
                  backgroundColor: effectiveVariant() === "filled" ? token().colorBgContainer : token().colorFillSecondary,
                  borderWidth: effectiveVariant() === "filled" ? token().lineWidth : 0,
                  borderColor: effectiveVariant() === "filled" ? token().colorSplit : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {props.maxTagPlaceholder !== undefined
                  ? renderNode(
                      typeof props.maxTagPlaceholder === "function"
                        ? props.maxTagPlaceholder(omittedTags())
                        : props.maxTagPlaceholder,
                      { fontSize: token().fontSize, color: token().colorText },
                    )
                  : <Text style={{ fontSize: token().fontSize, color: token().colorText }}>{`+ ${omittedTags().length} ...`}</Text>}
              </View>
            </If>

            <If when={canSearch() && open()}>
              <BaseInput
                ref={(n) => { searchInputRef = n; }}
                class={sem().classes.input}
                value={searchQuery()}
                placeholder={!hasValue() ? (typeof props.placeholder === "string" ? props.placeholder : "") : ""}
                onChange={(e) => handleSearchInput(e.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") handleSearchEnter(searchQuery());
                  else handleTriggerKeyDown(e, false);
                }}
                onSubmit={(e) => handleSearchEnter(e.text)}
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

        <If when={showFeedbackIcon()}>
          {() => formCtx.feedbackIcon!()}
        </If>

        <If when={isMulti() && props.maxCount !== undefined}>
          <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription, flexShrink: 0, fontVariant: ["tabular-nums"] }}>
            {`${selectedList().length} / ${props.maxCount}`}
          </Text>
        </If>

        <If when={clearVisible()}>
          <View
            class={sem().classes.clear}
            role="button"
            accessibilityLabel="Clear"
            onMouseEnter={() => clearHovered.set(true)}
            onMouseLeave={() => clearHovered.set(false)}
            onPress={handleClear}
            style={mergeStyles(
              {
                flexShrink: 0,
                cursor: "pointer",
                alignItems: "center",
                justifyContent: "center",
                transitionProperty: "opacity, color",
                transitionDuration: 200,
              },
              sem().styles.clear,
            )}
          >
            {typeof props.allowClear === "object" && props.allowClear?.clearIcon !== undefined
              ? renderTintedNode(props.allowClear.clearIcon, () => (clearHovered() ? token().colorIcon : token().colorTextQuaternary), { fontSize: 12, color: clearHovered() ? token().colorIcon : token().colorTextQuaternary })
              : <CloseCircleFilled size={12} color={clearHovered() ? token().colorIcon : token().colorTextQuaternary} />}
          </View>
        </If>

        <If when={props.showArrow !== false && !clearVisible() && props.suffix !== null && props.suffixIcon !== null}>
          <View
            class={sem().classes.suffix}
            onPress={() => {
              if (isDisabled()) return;
              suppressTriggerOnce();
              setOpen(!open());
              if (canSearch()) {
                queueMicrotask(() => searchInputRef?.focus());
              }
            }}
            style={mergeStyles(
              {
                flexShrink: 0,
                alignItems: "center",
                justifyContent: "center",
                cursor: isDisabled() ? "not-allowed" : "pointer",
                transitionProperty: "opacity, color",
                transitionDuration: 200,
              },
              sem().styles.suffix,
            )}
          >
            {props.loading
              ? <Loading spin size={12} color={token().colorTextQuaternary} />
              : props.suffix !== undefined
                ? renderNode(props.suffix, { color: token().colorTextQuaternary })
                : props.suffixIcon !== undefined
                  ? renderNode(props.suffixIcon, { color: token().colorTextQuaternary })
                  : canSearch() && open()
                    ? <Search size={12} color={token().colorTextQuaternary} />
                    : <Down size={12} color={token().colorTextQuaternary} />}
          </View>
        </If>
      </View>

      <PopupOverlay
        open={open()}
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
