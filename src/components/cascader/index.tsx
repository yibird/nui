import { Button, Input as BaseInput } from "nsh/base";
import { Scroll, Text, View, cleanup, computed, effect, signal } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { getControlFrameStyle, MiniCheckbox, PopupOverlay, resolveControlFontSize, resolveControlHeight, resolveControlRadius, resolveControlStatus, resolveControlVariant } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { CloseCircleFilled, Close, Down, Left, Loading, renderTintedNode, Right, Search, Up } from "../_icons";
import type {
  CascaderBaseProps,
  CascaderCheckedStrategy,
  CascaderFieldNames,
  CascaderMultipleValue,
  CascaderOption,
  CascaderPanelProps,
  CascaderProps,
  CascaderSearchConfig,
  CascaderSingleValue,
  CascaderValue,
  CascaderValueItem,
} from "./types";

export type {
  CascaderCheckedStrategy,
  CascaderValueItem,
  CascaderSingleValue,
  CascaderMultipleValue,
  CascaderValue,
  CascaderFieldNames,
  CascaderOption,
  CascaderSearchConfig,
  CascaderSemanticName,
  CascaderBaseProps,
  CascaderPanelProps,
  CascaderProps,
} from "./types";

export const SHOW_PARENT = "SHOW_PARENT" as const;
export const SHOW_CHILD = "SHOW_CHILD" as const;

function getFieldNames(fn?: CascaderFieldNames): Required<CascaderFieldNames> {
  return {
    label: fn?.label ?? "label",
    value: fn?.value ?? "value",
    children: fn?.children ?? "children",
  };
}

function getOptVal(opt: CascaderOption, fn: Required<CascaderFieldNames>): CascaderValueItem {
  return (opt[fn.value] ?? opt.value ?? "") as CascaderValueItem;
}

function getOptLabel(opt: CascaderOption, fn: Required<CascaderFieldNames>): JSX.Element {
  return (opt[fn.label] ?? opt.label ?? String(getOptVal(opt, fn))) as JSX.Element;
}

function getOptLabelText(opt: CascaderOption, fn: Required<CascaderFieldNames>): string {
  const lbl = getOptLabel(opt, fn);
  if (typeof lbl === "string" || typeof lbl === "number") return String(lbl);
  return String(getOptVal(opt, fn));
}

function getOptChildren(opt: CascaderOption, fn: Required<CascaderFieldNames>): CascaderOption[] {
  const kids = opt[fn.children];
  return Array.isArray(kids) ? (kids as CascaderOption[]) : [];
}

function isLeafOption(opt: CascaderOption, fn: Required<CascaderFieldNames>): boolean {
  if (opt.isLeaf !== undefined) return opt.isLeaf;
  return getOptChildren(opt, fn).length === 0;
}

function pathKey(path: CascaderSingleValue): string {
  return path.map((p) => String(p)).join("\u0000");
}

function samePath(a: CascaderSingleValue, b: CascaderSingleValue): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function isPathPrefix(prefix: CascaderSingleValue, full: CascaderSingleValue): boolean {
  if (prefix.length > full.length) return false;
  for (let i = 0; i < prefix.length; i += 1) {
    if (prefix[i] !== full[i]) return false;
  }
  return true;
}

function findPathOptions(
  options: CascaderOption[],
  path: CascaderSingleValue,
  fn: Required<CascaderFieldNames>,
): CascaderOption[] {
  const out: CascaderOption[] = [];
  let level = options;
  for (const val of path) {
    const found = level.find((o) => getOptVal(o, fn) === val);
    if (!found) break;
    out.push(found);
    level = getOptChildren(found, fn);
  }
  return out;
}

function collectLeafPaths(
  opt: CascaderOption,
  prefix: CascaderSingleValue,
  fn: Required<CascaderFieldNames>,
  parentDisabled = false,
): CascaderSingleValue[] {
  const disabled = Boolean(opt.disabled) || parentDisabled;
  const cur = [...prefix, getOptVal(opt, fn)];
  const kids = getOptChildren(opt, fn);
  if (kids.length === 0) {
    return disabled ? [] : [cur];
  }
  const res: CascaderSingleValue[] = [];
  for (const k of kids) {
    res.push(...collectLeafPaths(k, cur, fn, disabled));
  }
  return res;
}

function flattenAllPaths(
  options: CascaderOption[],
  fn: Required<CascaderFieldNames>,
  changeOnSelect = false,
  prefix: CascaderOption[] = [],
  parentDisabled = false,
): Array<{ path: CascaderSingleValue; options: CascaderOption[]; disabled: boolean }> {
  const out: Array<{ path: CascaderSingleValue; options: CascaderOption[]; disabled: boolean }> = [];
  for (const opt of options) {
    const disabled = Boolean(opt.disabled) || parentDisabled;
    const nextOpts = [...prefix, opt];
    const nextVals = nextOpts.map((o) => getOptVal(o, fn));
    const kids = getOptChildren(opt, fn);
    if (kids.length === 0 || changeOnSelect) {
      out.push({ path: nextVals, options: nextOpts, disabled });
    }
    if (kids.length > 0) {
      out.push(...flattenAllPaths(kids, fn, changeOnSelect, nextOpts, disabled));
    }
  }
  return out;
}

function collapseToDisplayPaths(
  options: CascaderOption[],
  selectedLeafPaths: CascaderSingleValue[],
  strategy: CascaderCheckedStrategy,
  fn: Required<CascaderFieldNames>,
): CascaderSingleValue[] {
  if (strategy === SHOW_CHILD) return selectedLeafPaths;
  const leafSet = new Set(selectedLeafPaths.map(pathKey));
  const out: CascaderSingleValue[] = [];

  const walk = (list: CascaderOption[], prefix: CascaderSingleValue) => {
    for (const opt of list) {
      const cur = [...prefix, getOptVal(opt, fn)];
      const leaves = collectLeafPaths(opt, prefix, fn);
      if (leaves.length > 0 && leaves.every((l) => leafSet.has(pathKey(l)))) {
        out.push(cur);
      } else {
        const kids = getOptChildren(opt, fn);
        if (kids.length > 0) walk(kids, cur);
      }
    }
  };
  walk(options, []);
  return out;
}

function expandToLeafPaths(
  options: CascaderOption[],
  paths: CascaderSingleValue[],
  fn: Required<CascaderFieldNames>,
): CascaderSingleValue[] {
  const map = new Map<string, CascaderSingleValue>();
  for (const p of paths) {
    const opts = findPathOptions(options, p, fn);
    const last = opts[opts.length - 1];
    if (!last) {
      map.set(pathKey(p), p);
      continue;
    }
    const leaves = collectLeafPaths(last, p.slice(0, -1), fn);
    if (leaves.length === 0) {
      map.set(pathKey(p), p);
    } else {
      for (const lp of leaves) map.set(pathKey(lp), lp);
    }
  }
  return Array.from(map.values());
}

function isMultipleValue(v: CascaderValue | undefined): v is CascaderMultipleValue {
  return Array.isArray(v) && (v.length === 0 || Array.isArray(v[0]));
}

interface InternalPanelProps extends CascaderBaseProps {
  onLeafSelect?: () => void;
}

function CascaderColumnsView(props: InternalPanelProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const config = useConfig();

  const fn = computed(() => getFieldNames(props.fieldNames));
  const options = () => props.options ?? [];
  const multiple = () => Boolean(props.multiple);
  const strategy = () => props.showCheckedStrategy ?? SHOW_PARENT;

  const activePath = signal<CascaderSingleValue>([]);
  const loadingKeys = signal<Record<string, boolean>>({});
  let hoverExpandTimer: ReturnType<typeof setTimeout> | undefined;
  const clearHoverExpandTimer = () => {
    if (hoverExpandTimer !== undefined) {
      clearTimeout(hoverExpandTimer);
      hoverExpandTimer = undefined;
    }
  };
  cleanup(clearHoverExpandTimer);

  const [mergedValue, setMergedValue] = useMergedState<CascaderValue>([], {
    value: () => props.value,
    defaultValue: () => props.defaultValue,
  });

  const singleValue = computed<CascaderSingleValue>(() => {
    const v = mergedValue();
    if (multiple()) return [];
    return Array.isArray(v) && !Array.isArray(v[0]) ? (v as CascaderSingleValue) : [];
  });

  effect(() => {
    const v = mergedValue();
    if (!multiple()) {
      const sv = Array.isArray(v) && !Array.isArray(v[0]) ? (v as CascaderSingleValue) : [];
      activePath.set(sv);
    } else if (!Array.isArray(v) || v.length === 0) {
      activePath.set([]);
    }
  });

  const selectedLeafPaths = computed<CascaderSingleValue[]>(() => {
    const v = mergedValue();
    if (!multiple()) return [];
    const arr = isMultipleValue(v) ? v : [];
    return expandToLeafPaths(options(), arr, fn());
  });

  const columns = computed<CascaderOption[][]>(() => {
    const cols: CascaderOption[][] = [];
    const root = options();
    if (root.length === 0) return cols;
    cols.push(root);
    const ap = activePath().length > 0 ? activePath() : singleValue();
    let cur = root;
    for (const val of ap) {
      const hit = cur.find((o) => getOptVal(o, fn()) === val);
      if (!hit) break;
      const kids = getOptChildren(hit, fn());
      if (kids.length === 0) break;
      cols.push(kids);
      cur = kids;
    }
    return cols;
  });

  const emitSingle = (path: CascaderSingleValue, closeIfLeaf: boolean) => {
    setMergedValue(path);
    const opts = findPathOptions(options(), path, fn());
    props.onChange?.(path, opts);
    if (closeIfLeaf) props.onLeafSelect?.();
  };

  const selectedLeafKeySet = computed(() => new Set(selectedLeafPaths().map(pathKey)));

  // Bottom-up O(N) leaf-check aggregation so each option row reads check state in O(1)
  const checkStateMap = computed(() => {
    const map = new Map<string, { checked: boolean; indeterminate: boolean }>();
    if (!multiple()) return map;
    const set = selectedLeafKeySet();
    const f = fn();
    const walk = (
      opt: CascaderOption,
      prefix: CascaderSingleValue,
      parentDisabled = false,
    ): { total: number; hit: number } => {
      const disabled = Boolean(opt.disabled) || parentDisabled;
      const curPath = [...prefix, getOptVal(opt, f)];
      const curKey = pathKey(curPath);
      const kids = getOptChildren(opt, f);
      if (kids.length === 0) {
        const hit = set.has(curKey) ? 1 : 0;
        map.set(curKey, { checked: hit === 1, indeterminate: false });
        return disabled ? { total: 0, hit: 0 } : { total: 1, hit };
      }
      let total = 0;
      let hit = 0;
      for (const k of kids) {
        const res = walk(k, curPath, disabled);
        total += res.total;
        hit += res.hit;
      }
      map.set(curKey, {
        checked: total > 0 && hit === total,
        indeterminate: hit > 0 && hit < total,
      });
      return { total, hit };
    };
    for (const rootOpt of options()) walk(rootOpt, []);
    return map;
  });

  const toggleMultiOption = (opt: CascaderOption, prefix: CascaderSingleValue) => {
    if (props.disabled || opt.disabled) return;
    const leaves = collectLeafPaths(opt, prefix, fn());
    const curMap = new Map(selectedLeafPaths().map((p) => [pathKey(p), p]));
    const allChecked = leaves.length > 0 && leaves.every((l) => curMap.has(pathKey(l)));
    if (allChecked) {
      for (const l of leaves) curMap.delete(pathKey(l));
    } else {
      for (const l of leaves) curMap.set(pathKey(l), l);
    }
    const nextLeaves = Array.from(curMap.values());
    const displayPaths = collapseToDisplayPaths(options(), nextLeaves, strategy(), fn());
    const displayOpts = displayPaths.map((p) => findPathOptions(options(), p, fn()));
    setMergedValue(displayPaths);
    props.onChange?.(displayPaths, displayOpts);
  };

  const getCheckState = (opt: CascaderOption, prefix: CascaderSingleValue): { checked: boolean; indeterminate: boolean } => {
    const key = pathKey([...prefix, getOptVal(opt, fn())]);
    return checkStateMap().get(key) ?? { checked: false, indeterminate: false };
  };

  const triggerLoadData = async (nextPath: CascaderSingleValue, opt: CascaderOption) => {
    if (!props.loadData || isLeafOption(opt, fn()) || getOptChildren(opt, fn()).length > 0) return;
    const key = pathKey(nextPath);
    if (loadingKeys()[key]) return;
    loadingKeys.set({ ...loadingKeys(), [key]: true });
    try {
      const selectedOpts = findPathOptions(options(), nextPath, fn());
      await props.loadData(selectedOpts);
    } finally {
      const copy = { ...loadingKeys() };
      delete copy[key];
      loadingKeys.set(copy);
    }
  };

  const handleActivate = (opt: CascaderOption, colIdx: number, viaHover: boolean) => {
    if (props.disabled || opt.disabled) return;
    const base = (activePath().length > 0 ? activePath() : singleValue()).slice(0, colIdx);
    const nextPath = [...base, getOptVal(opt, fn())];
    const hasKids = getOptChildren(opt, fn()).length > 0;
    const isLeaf = isLeafOption(opt, fn()) && !hasKids;

    activePath.set(nextPath);
    void triggerLoadData(nextPath, opt);

    if (viaHover) return;

    if (multiple()) {
      if (isLeaf && (!props.loadData || opt.isLeaf === true)) {
        toggleMultiOption(opt, base);
      } else if (props.changeOnSelect) {
        toggleMultiOption(opt, base);
      }
      return;
    }

    if (isLeaf || props.changeOnSelect) {
      emitSingle(nextPath, isLeaf);
    }
  };

  return (
    <View
      class={cx(props.rootClass, props.class)}
      style={mergeStyles(
        {
          flexDirection: "row",
          direction: config.direction() === "rtl" ? "rtl" : "ltr",
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          overflow: "hidden",
        },
        props.style,
      )}
    >
      <If
        when={columns().length > 0}
        else={
          <View style={{ paddingVertical: 16, paddingHorizontal: 20, minWidth: 160, alignItems: "center", justifyContent: "center" }}>
            <If
              when={props.notFoundContent !== undefined}
              else={
                <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                  {locale().Empty.description}
                </Text>
              }
            >
              {renderNode(props.notFoundContent, { fontSize: token().fontSize, color: token().colorTextDescription })}
            </If>
          </View>
        }
      >
        <Each of={columns()} key="index">
          {(col, colIdx) => (
    <Scroll
      style={{
        minWidth: 111,
        height: 180,
        padding: 4,
        ...(config.direction() === "rtl"
          ? { borderRightWidth: colIdx() > 0 ? 1 : 0, borderRightColor: token().colorSplit }
          : { borderLeftWidth: colIdx() > 0 ? 1 : 0, borderLeftColor: token().colorSplit }),
      }}
    >
      <Each of={col()} key={(item) => String(getOptVal(item, fn()))}>
        {(opt) => {
          const optPath = () => {
            const base = (activePath().length > 0 ? activePath() : singleValue()).slice(0, colIdx());
            return [...base, getOptVal(opt(), fn())];
          };
          const prefixPath = () => optPath().slice(0, colIdx());
          const isActive = () => {
            const ap = activePath().length > 0 ? activePath() : singleValue();
            return ap[colIdx()] === getOptVal(opt(), fn());
          };
          const isSelected = () => !multiple() && (samePath(singleValue(), optPath()) || isPathPrefix(optPath(), singleValue()));
          const hasKids = () => getOptChildren(opt(), fn()).length > 0;
          const showExpand = () => !isLeafOption(opt(), fn()) || hasKids();
          const isLoading = () => Boolean(opt().loading || loadingKeys()[pathKey(optPath())]);
          const checkState = () => getCheckState(opt(), prefixPath());
          const isDisabled = () => Boolean(props.disabled || opt().disabled);
          let innerPressHandled = false;

          return (
            <View
              onMouseEnter={() => {
                if (props.expandTrigger === "hover") {
                  clearHoverExpandTimer();
                  hoverExpandTimer = setTimeout(() => {
                    hoverExpandTimer = undefined;
                    handleActivate(opt(), colIdx(), true);
                  }, 150);
                }
              }}
              onMouseLeave={
                props.expandTrigger === "hover"
                  ? () => clearHoverExpandTimer()
                  : undefined
              }
              onPress={() => {
                clearHoverExpandTimer();
                if (innerPressHandled) {
                  innerPressHandled = false;
                  return;
                }
                handleActivate(opt(), colIdx(), false);
              }}
              hoverStyle={isDisabled() || isSelected() || isActive() ? undefined : { backgroundColor: token().controlItemBgHover }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: 12,
                paddingVertical: 5,
                minHeight: token().controlHeight,
                maxWidth: 400,
                borderRadius: token().borderRadiusSM,
                backgroundColor: isSelected() || isActive() ? token().controlItemBgActive : "transparent",
                cursor: isDisabled() ? "not-allowed" : "pointer",
                transitionProperty: "background-color, color",
                transitionDuration: 200,
                direction: config.direction() === "rtl" ? "rtl" : "ltr",
              }}
            >
              <If when={multiple()}>
                <MiniCheckbox
                  style={config.direction() === "rtl" ? { marginLeft: 8 } : { marginRight: 8 }}
                  checked={checkState().checked}
                  indeterminate={checkState().indeterminate}
                  disabled={isDisabled()}
                  onPress={() => {
                    innerPressHandled = true;
                    queueMicrotask(() => {
                      innerPressHandled = false;
                    });
                    toggleMultiOption(opt(), prefixPath());
                  }}
                />
              </If>
              <View style={{ flex: 1, ...(config.direction() === "rtl" ? { marginLeft: showExpand() ? 4 : 0 } : { marginRight: showExpand() ? 4 : 0 }) }}>
                {props.optionRender
                  ? renderNode(props.optionRender(opt()), {
                      fontSize: token().fontSize,
                      lineHeight: 22,
                      color: isDisabled() ? token().colorTextDisabled : token().colorText,
                      fontWeight: isSelected() || isActive() ? "600" : "400",
                    })
                  : renderNode(getOptLabel(opt(), fn()), {
                      fontSize: token().fontSize,
                      lineHeight: 22,
                      color: isDisabled() ? token().colorTextDisabled : token().colorText,
                      fontWeight: isSelected() || isActive() ? "600" : "400",
                    })}
              </View>
              <If when={isLoading()}>
                {props.loadingIcon ?? <Loading size={12} color={token().colorPrimary} spin />}
              </If>
              <If when={!isLoading() && showExpand()}>
                {props.expandIcon ?? (
                  config.direction() === "rtl"
                    ? <Left size={12} color={isDisabled() ? token().colorTextDisabled : token().colorTextDescription} />
                    : <Right size={12} color={isDisabled() ? token().colorTextDisabled : token().colorTextDescription} />
                )}
              </If>
            </View>
          );
        }}
      </Each>
    </Scroll>
          )}
        </Each>
      </If>
    </View>
  );
}

export function CascaderPanel(props: CascaderPanelProps): JSX.Element {
  const { token } = useToken();
  return (
    <CascaderColumnsView
      {...props}
      style={mergeStyles(
        {
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: token().colorBorderSecondary,
          borderRadius: token().borderRadiusLG,
        },
        props.style,
      )}
    />
  );
}

function CascaderComponent(props: CascaderProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  if (formCtx.registerFeedbackHost) {
    cleanup(formCtx.registerFeedbackHost());
  }

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const fn = computed(() => getFieldNames(props.fieldNames));

  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = () => resolveControlVariant(props.variant, props.bordered, config.variant());
  const mergedStatus = (): ValidateStatus => resolveControlStatus(props.status, formCtx.status());

  const controlHeight = () => resolveControlHeight(mergedSize(), token());
  const fontSize = () => resolveControlFontSize(mergedSize(), token());

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<CascaderValue>([], {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return Array.isArray(fv) ? (fv as CascaderValue) : [];
      }
      return undefined;
    },
    defaultValue: () => props.defaultValue,
  });

  const [open, setOpenState] = useMergedState<boolean>(false, {
    value: () => props.open,
    defaultValue: () => props.defaultOpen,
    onChange: (next) => {
      props.onOpenChange?.(next);
      props.onDropdownVisibleChange?.(next);
      props.onPopupVisibleChange?.(next);
    },
  });

  const controlRadius = () => resolveControlRadius(mergedSize(), mergedVariant(), token());
  const tagHeight = () => Math.max(14, controlHeight() - 8);

  const searchText = signal("");
  const contentWidth = signal(0);
  const hovered = signal(false);
  const focused = signal(false);
  const clearHovered = signal(false);
  let suppressNextPress = false;
  let triggerRef: ViewRef | null = null;

  const setOpen = (next: boolean) => {
    if (mergedDisabled() && next) return;
    setOpenState(next);
    if (!next) {
      searchText.set("");
      formCtx.onFieldBlur?.();
    }
  };

  const singleValue = computed<CascaderSingleValue>(() => {
    const v = mergedValue();
    if (props.multiple) return [];
    return Array.isArray(v) && !Array.isArray(v[0]) ? (v as CascaderSingleValue) : [];
  });

  const multiValues = computed<CascaderMultipleValue>(() => {
    const v = mergedValue();
    if (!props.multiple) return [];
    return isMultipleValue(v) ? v : [];
  });
  const selectedMultiPathKeySet = computed<Set<string>>(
    () => new Set(multiValues().map(pathKey)),
  );

  const hasValue = () => (props.multiple ? multiValues().length > 0 : singleValue().length > 0);
  const canClear = () => Boolean((props.allowClear ?? true) && !mergedDisabled() && hasValue());

  const handleChange = (val: CascaderValue, selectedOptions: CascaderOption[] | CascaderOption[][]) => {
    setMergedValue(val);
    props.onChange?.(val, selectedOptions);
    formCtx.onFieldChange?.(val);
  };

  const handleClear = () => {
    const empty: CascaderValue = [];
    handleChange(empty, []);
    searchText.set("");
    props.onClear?.();
  };

  const removeMultiTag = (target: CascaderSingleValue) => {
    if (mergedDisabled()) return;
    suppressNextPress = true;
    queueMicrotask(() => {
      suppressNextPress = false;
    });
    const next = multiValues().filter((p) => !samePath(p, target));
    const opts = next.map((p) => findPathOptions(props.options ?? [], p, fn()));
    handleChange(next, opts);
  };

  const displaySingleNode = computed<JSX.Element>(() => {
    const sv = singleValue();
    if (sv.length === 0) return null;
    const opts = findPathOptions(props.options ?? [], sv, fn());
    const labels = opts.length > 0 ? opts.map((o) => getOptLabelText(o, fn())) : sv.map(String);
    if (props.displayRender) {
      return renderNode(props.displayRender(labels, opts), { fontSize: fontSize(), color: token().colorText });
    }
    return (
      <Text style={{ fontSize: fontSize(), color: mergedDisabled() ? token().colorTextDisabled : token().colorText, numberOfLines: 1 }}>
        {labels.join(" / ")}
      </Text>
    );
  });

  const selectedLeafPathsForSearch = computed<CascaderSingleValue[]>(() =>
    props.multiple ? expandToLeafPaths(props.options ?? [], multiValues(), fn()) : [],
  );
  const selectedLeafKeySetForSearch = computed<Set<string>>(
    () => new Set(selectedLeafPathsForSearch().map(pathKey)),
  );

  const visibleTags = computed(() => {
    const all = multiValues();
    if (props.maxTagCount === "responsive") {
      const avail = contentWidth();
      if (avail <= 0 || all.length <= 1) return { shown: all, omitted: [] as CascaderMultipleValue };
      const reserve = 52;
      let used = 0;
      let fit = 0;
      for (const p of all) {
        const opts = findPathOptions(props.options ?? [], p, fn());
        const lbl = (opts.length > 0 ? opts.map((o) => getOptLabelText(o, fn())) : p.map(String)).join(" / ");
        let px = 0;
        for (const ch of lbl) px += ch.charCodeAt(0) > 127 ? 12 : 7;
        const w = Math.max(38, px + 30) + 4;
        if (fit > 0 && used + w > avail - reserve) break;
        used += w;
        fit += 1;
      }
      const limit = Math.max(1, fit);
      return { shown: all.slice(0, limit), omitted: all.slice(limit) };
    }
    const max = typeof props.maxTagCount === "number" ? props.maxTagCount : all.length;
    return {
      shown: all.slice(0, max),
      omitted: all.slice(max),
    };
  });

  const searchResults = computed(() => {
    const q = searchText().trim();
    if (!q) return [];
    const cfg: CascaderSearchConfig = typeof props.showSearch === "object" ? props.showSearch : {};
    const all = flattenAllPaths(props.options ?? [], fn(), Boolean(props.changeOnSelect));
    const filtered = all.filter((entry) => {
      if (cfg.filter) return cfg.filter(q, entry.options, fn());
      return entry.options.some((o) => getOptLabelText(o, fn()).toLowerCase().includes(q.toLowerCase()));
    });
    const limit = cfg.limit === undefined ? 50 : cfg.limit;
    return limit === false ? filtered : filtered.slice(0, limit);
  });

  const renderMenu = () => {
    const showSearch = Boolean(props.showSearch);
    const hasQuery = showSearch && searchText().trim().length > 0;
    const content = (
      <View
        style={{
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          boxShadow: token().boxShadowSecondary,
          overflow: "hidden",
        }}
      >
        <If when={showSearch}>
          <View
            style={{
              padding: 8,
              borderBottomWidth: 1,
              borderBottomColor: token().colorSplit,
            }}
          >
            <BaseInput
              value={searchText()}
              placeholder={locale().global.placeholder}
              onChange={(e) => {
                searchText.set(e.value);
                props.onSearch?.(e.value);
              }}
              style={{
                height: 28,
                paddingHorizontal: 8,
                fontSize: token().fontSize,
                color: token().colorText,
                placeholderColor: token().colorTextPlaceholder,
                caretColor: token().colorPrimary,
                backgroundColor: token().colorBgContainer,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: token().colorBorder,
                borderRadius: token().borderRadiusSM,
              }}
            />
          </View>
        </If>
        <If
          when={hasQuery}
          else={
            <CascaderColumnsView
              options={props.options}
              fieldNames={props.fieldNames}
              value={mergedValue()}
              multiple={props.multiple}
              changeOnSelect={props.changeOnSelect}
              expandTrigger={props.expandTrigger}
              showCheckedStrategy={props.showCheckedStrategy}
              disabled={mergedDisabled()}
              loadData={props.loadData}
              notFoundContent={props.notFoundContent}
              optionRender={props.optionRender}
              expandIcon={props.expandIcon}
              loadingIcon={props.loadingIcon}
              onChange={(val, opts) => handleChange(val, opts)}
              onLeafSelect={() => setOpen(false)}
            />
          }
        >
          <Scroll style={{ maxHeight: 224, minWidth: 220, paddingVertical: 4 }}>
            <If
              when={searchResults().length > 0}
              else={
                <View style={{ padding: 16, alignItems: "center" }}>
                  <If
                    when={props.notFoundContent !== undefined}
                    else={
                      <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                        {locale().Empty.description}
                      </Text>
                    }
                  >
                    {renderNode(props.notFoundContent, { fontSize: token().fontSize, color: token().colorTextDescription })}
                  </If>
                </View>
              }
            >
              <Each of={searchResults()} key={(item) => pathKey(item.path)}>
                {(entry) => {
                  const cfg = (): CascaderSearchConfig => (typeof props.showSearch === "object" ? props.showSearch : {});
                  const isEntryChecked = () => {
                    if (!props.multiple) return false;
                    const leafSet = selectedLeafKeySetForSearch();
                    const lastOpt = entry().options[entry().options.length - 1];
                    const leaves = lastOpt
                      ? collectLeafPaths(lastOpt, entry().path.slice(0, -1), fn())
                      : [entry().path];
                    return leaves.length > 0 && leaves.every((l) => leafSet.has(pathKey(l)));
                  };
                  const toggleSearchEntry = () => {
                    if (entry().disabled) return;
                    if (props.multiple) {
                      const lastOpt = entry().options[entry().options.length - 1];
                      const leaves = lastOpt
                        ? collectLeafPaths(lastOpt, entry().path.slice(0, -1), fn())
                        : [entry().path];
                      const curMap = new Map(selectedLeafPathsForSearch().map((p) => [pathKey(p), p]));
                      const allChecked = leaves.length > 0 && leaves.every((l) => curMap.has(pathKey(l)));
                      if (allChecked) {
                        for (const l of leaves) curMap.delete(pathKey(l));
                      } else {
                        for (const l of leaves) curMap.set(pathKey(l), l);
                      }
                      const nextLeaves = Array.from(curMap.values());
                      const displayPaths = collapseToDisplayPaths(
                        props.options ?? [],
                        nextLeaves,
                        props.showCheckedStrategy ?? SHOW_PARENT,
                        fn(),
                      );
                      const nextOpts = displayPaths.map((p) => findPathOptions(props.options ?? [], p, fn()));
                      handleChange(displayPaths, nextOpts);
                    } else {
                      handleChange(entry().path, entry().options);
                      setOpen(false);
                    }
                  };
                  return (
                    <View
                      onPress={toggleSearchEntry}
                      hoverStyle={entry().disabled ? undefined : { backgroundColor: token().controlItemBgHover }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        cursor: entry().disabled ? "not-allowed" : "pointer",
                      }}
                    >
                      <If when={Boolean(props.multiple)}>
                        <MiniCheckbox
                          style={{ marginRight: 8 }}
                          checked={isEntryChecked()}
                          disabled={entry().disabled}
                        />
                      </If>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        {cfg().render
                          ? renderNode(
                              cfg().render!({
                                inputValue: searchText(),
                                path: entry().options,
                                fieldNames: fn(),
                              }),
                              { fontSize: token().fontSize, color: entry().disabled ? token().colorTextDisabled : token().colorText },
                            )
                          : (
                            <Text style={{ fontSize: token().fontSize, color: entry().disabled ? token().colorTextDisabled : token().colorText, numberOfLines: 1 }}>
                              {entry().options.map((o) => getOptLabelText(o, fn())).join(" / ")}
                            </Text>
                          )}
                      </View>
                    </View>
                  );
                }}
              </Each>
            </If>
          </Scroll>
        </If>
      </View>
    );
    return props.popupRender ? props.popupRender(content) : content;
  };

  return (
    <View
      ref={(r) => {
        triggerRef = r;
      }}
      role="combobox"
      focusable={!mergedDisabled()}
      accessibilityState={{ expanded: open(), disabled: mergedDisabled() }}
      onFocus={() => focused.set(true)}
      onBlur={() => {
        focused.set(false);
        formCtx.onFieldBlur?.();
      }}
      onKeyDown={
        mergedDisabled()
          ? undefined
          : (e) => {
              if (e.key === "ArrowDown") {
                if (!open()) setOpen(true);
              } else if (e.key === "Escape" && open()) {
                setOpen(false);
              }
            }
      }
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => {
        if (suppressNextPress) {
          suppressNextPress = false;
          return;
        }
        setOpen(!open());
      }}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          minHeight: controlHeight(),
          paddingHorizontal: mergedSize() === "small" ? 7 : 11,
          paddingVertical: props.multiple ? 2 : 0,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
          minWidth: 184,
          gap: 4,
          transitionProperty: "colors",
          transitionDuration: 200,
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), open() || focused(), hovered(), mergedDisabled(), controlRadius()),
        props.style,
        semantic().styles.root,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View class={semantic().classes.prefix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.prefix)}>
          {renderTintedNode(props.prefix, () => token().colorTextSecondary, { fontSize: fontSize(), color: token().colorTextSecondary })}
        </View>
      </If>

      <View
        class={semantic().classes.content}
        onLayout={(e) => {
          if (e.bounds.size.width > 0) contentWidth.set(e.bounds.size.width);
        }}
        style={mergeStyles(
          { flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4, overflow: "hidden" },
          semantic().styles.content,
        )}
      >
        <If when={!hasValue()}>
          <Text
            class={semantic().classes.placeholder}
            style={mergeStyles({ fontSize: fontSize(), color: token().colorTextPlaceholder, numberOfLines: 1 } as TextStyle, semantic().styles.placeholder as StyleProp<TextStyle>)}
          >
            {props.placeholder ?? locale().global.placeholder}
          </Text>
        </If>

        <If when={!props.multiple && hasValue()}>{displaySingleNode()}</If>

        <If when={props.multiple && hasValue()}>
          <Each of={visibleTags().shown} key={(p) => pathKey(p)}>
            {(tagPath) => {
              const tagContent = () => {
                const opts = findPathOptions(props.options ?? [], tagPath(), fn());
                const labels = opts.length > 0 ? opts.map((o) => getOptLabelText(o, fn())) : tagPath().map(String);
                if (props.displayRender) {
                  return renderNode(props.displayRender(labels, opts), {
                    fontSize: token().fontSizeSM,
                    color: mergedDisabled() ? token().colorTextDisabled : token().colorText,
                  });
                }
                return (
                  <Text
                    style={{ fontSize: token().fontSizeSM, color: mergedDisabled() ? token().colorTextDisabled : token().colorText, numberOfLines: 1 }}
                  >
                    {labels.join(" / ")}
                  </Text>
                );
              };
              if (props.tagRender) {
                return props.tagRender({
                  label: tagContent(),
                  value: tagPath(),
                  disabled: mergedDisabled(),
                  closable: !mergedDisabled(),
                  onClose: () => removeMultiTag(tagPath()),
                });
              }
              return (
                <View
                  class={semantic().classes.item}
                  style={mergeStyles(
                    {
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: mergedVariant() === "filled" ? token().colorBgContainer : token().colorFillSecondary,
                      borderWidth: mergedVariant() === "filled" ? 1 : 0,
                      borderColor: mergedVariant() === "filled" ? token().colorSplit : "transparent",
                      borderRadius: token().borderRadiusSM,
                      paddingLeft: 8,
                      paddingRight: mergedDisabled() ? 8 : 4,
                      height: tagHeight(),
                      gap: 4,
                    },
                    semantic().styles.item,
                  )}
                >
                  {tagContent()}
                  <If when={!mergedDisabled()}>
                    <View
                      class={semantic().classes.itemRemove}
                      onPress={() => removeMultiTag(tagPath())}
                      style={mergeStyles({ padding: 1, cursor: "pointer" }, semantic().styles.itemRemove)}
                    >
                      <Close size={10} color={token().colorTextSecondary} />
                    </View>
                  </If>
                </View>
              );
            }}
          </Each>
          <If when={visibleTags().omitted.length > 0}>
            <View
              style={{
                backgroundColor: token().colorFillSecondary,
                borderRadius: token().borderRadiusSM,
                paddingHorizontal: 6,
                height: tagHeight(),
                justifyContent: "center",
              }}
            >
              {props.maxTagPlaceholder !== undefined
                ? renderNode(
                    typeof props.maxTagPlaceholder === "function"
                      ? props.maxTagPlaceholder(visibleTags().omitted)
                      : props.maxTagPlaceholder,
                    { fontSize: token().fontSizeSM, color: token().colorText },
                  )
                : (
                  <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
                    {`+${visibleTags().omitted.length}...`}
                  </Text>
                )}
            </View>
          </If>
        </If>
      </View>

      <If when={formCtx.hasFeedback() && formCtx.status() !== "" && Boolean(formCtx.feedbackIcon)}>
        <View style={{ flexShrink: 0, alignItems: "center", justifyContent: "center" }}>
          {() => formCtx.feedbackIcon!()}
        </View>
      </If>

      <If
        when={canClear() && (hovered() || open())}
        else={
          <View class={semantic().classes.suffix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.suffix)}>
            {props.suffix ?? props.suffixIcon ?? (
              props.showSearch && open()
                ? <Search size={12} color={token().colorTextQuaternary} />
                : open()
                  ? <Up size={12} color={token().colorTextQuaternary} />
                  : <Down size={12} color={token().colorTextQuaternary} />
            )}
          </View>
        }
      >
        <View
          class={semantic().classes.clear}
          accessibilityLabel="Clear"
          onMouseEnter={() => clearHovered.set(true)}
          onMouseLeave={() => clearHovered.set(false)}
          onPress={() => {
            suppressNextPress = true;
            queueMicrotask(() => {
              suppressNextPress = false;
            });
            handleClear();
          }}
          style={mergeStyles({ flexShrink: 0, cursor: "pointer" }, semantic().styles.clear)}
        >
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <CloseCircleFilled size={12} color={clearHovered() ? token().colorIcon : token().colorTextQuaternary} />
          )}
        </View>
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
        motion="slide"
        duration={200}
        onPressOutside={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        style={props.popupStyle}
      >
        {renderMenu()}
      </PopupOverlay>
    </View>
  );
}

export const Cascader = Object.assign(CascaderComponent, {
  Panel: CascaderPanel,
  SHOW_PARENT,
  SHOW_CHILD,
});

export default Cascader;
