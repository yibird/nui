import { Button, Input as BaseInput } from "nsh/base";
import { Scroll, Text, View, computed, signal } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { PopupOverlay, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type SizeType, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { Icon } from "../icon";

export const SHOW_PARENT = "SHOW_PARENT" as const;
export const SHOW_CHILD = "SHOW_CHILD" as const;

export type CascaderCheckedStrategy = typeof SHOW_PARENT | typeof SHOW_CHILD;
export type CascaderValueItem = string | number;
export type CascaderSingleValue = CascaderValueItem[];
export type CascaderMultipleValue = CascaderSingleValue[];
export type CascaderValue = CascaderSingleValue | CascaderMultipleValue;

export interface CascaderFieldNames {
  label?: string;
  value?: string;
  children?: string;
}

export interface CascaderOption {
  value?: CascaderValueItem;
  label?: JSX.Element;
  children?: CascaderOption[];
  disabled?: boolean;
  isLeaf?: boolean;
  loading?: boolean;
  [key: string]: unknown;
}

export interface CascaderSearchConfig {
  filter?: (inputValue: string, path: CascaderOption[], fieldNames: Required<CascaderFieldNames>) => boolean;
  limit?: number | false;
  render?: (info: {
    inputValue: string;
    path: CascaderOption[];
    fieldNames: Required<CascaderFieldNames>;
  }) => JSX.Element;
}

export type CascaderSemanticName =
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

export interface CascaderBaseProps {
  options?: CascaderOption[];
  fieldNames?: CascaderFieldNames;
  value?: CascaderValue;
  defaultValue?: CascaderValue;
  multiple?: boolean;
  changeOnSelect?: boolean;
  expandTrigger?: "click" | "hover";
  showCheckedStrategy?: CascaderCheckedStrategy;
  disabled?: boolean;
  loadData?: (selectedOptions: CascaderOption[]) => void | Promise<void>;
  notFoundContent?: JSX.Element;
  optionRender?: (option: CascaderOption) => JSX.Element;
  expandIcon?: JSX.Element;
  loadingIcon?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  onChange?: (
    value: CascaderValue,
    selectedOptions: CascaderOption[] | CascaderOption[][],
  ) => void;
}

export interface CascaderPanelProps extends CascaderBaseProps {}

export interface CascaderProps extends CascaderBaseProps {
  showSearch?: boolean | CascaderSearchConfig;
  allowClear?: boolean | { clearIcon?: JSX.Element };
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placeholder?: string;
  displayRender?: (labels: string[], selectedOptions: CascaderOption[]) => JSX.Element;
  placement?: AntdPlacement;
  maxTagCount?: number | "responsive";
  open?: boolean;
  defaultOpen?: boolean;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  prefix?: JSX.Element;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  popupStyle?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<CascaderProps, CascaderSemanticName>;
  styles?: SemanticStylesType<CascaderProps, CascaderSemanticName, ViewStyle>;
  onSearch?: (search: string) => void;
  onOpenChange?: (open: boolean) => void;
  onDropdownVisibleChange?: (open: boolean) => void;
  onPopupVisibleChange?: (open: boolean) => void;
}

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

function MiniCheckbox(props: {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}): JSX.Element {
  const { token } = useToken();
  return (
    <Button
      disabled={props.disabled}
      onPress={() => props.onPress?.()}
      style={{
        width: 16,
        height: 16,
        borderRadius: token().borderRadiusSM,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: props.disabled
          ? token().colorBorderDisabled
          : props.checked || props.indeterminate
            ? token().colorPrimary
            : token().colorBorder,
        backgroundColor: props.disabled
          ? token().colorBgContainerDisabled
          : props.checked
            ? token().colorPrimary
            : token().colorBgContainer,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        marginRight: 8,
      }}
    >
      <If when={props.checked}>
        <Icon name="check" size={11} strokeWidth={2.5} color={props.disabled ? token().colorTextDisabled : "#ffffff"} />
      </If>
      <If when={!props.checked && props.indeterminate}>
        <View
          style={{
            width: 8,
            height: 2,
            borderRadius: 1,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </Button>
  );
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

  const [mergedValue, setMergedValue] = useMergedState<CascaderValue>([], {
    value: () => props.value,
    defaultValue: () => props.defaultValue,
  });

  const singleValue = computed<CascaderSingleValue>(() => {
    const v = mergedValue();
    if (multiple()) return [];
    return Array.isArray(v) && !Array.isArray(v[0]) ? (v as CascaderSingleValue) : [];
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

  const toggleMultiOption = (opt: CascaderOption, prefix: CascaderSingleValue) => {
    if (props.disabled || opt.disabled) return;
    const leaves = collectLeafPaths(opt, prefix, fn());
    const curSet = new Set(selectedLeafPaths().map(pathKey));
    const curMap = new Map(selectedLeafPaths().map((p) => [pathKey(p), p]));
    const allChecked = leaves.length > 0 && leaves.every((l) => curSet.has(pathKey(l)));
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
    const leaves = collectLeafPaths(opt, prefix, fn());
    if (leaves.length === 0) return { checked: false, indeterminate: false };
    const set = new Set(selectedLeafPaths().map(pathKey));
    let count = 0;
    for (const l of leaves) {
      if (set.has(pathKey(l))) count += 1;
    }
    return {
      checked: count === leaves.length,
      indeterminate: count > 0 && count < leaves.length,
    };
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
      if (isLeaf && !props.loadData) {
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
                minWidth: 120,
                maxHeight: 216,
                paddingVertical: 4,
                borderLeftWidth: colIdx() > 0 ? 1 : 0,
                borderLeftColor: token().colorSplit,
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

                  return (
                    <View
                      onMouseEnter={() => {
                        if (props.expandTrigger === "hover") {
                          handleActivate(opt(), colIdx(), true);
                        }
                      }}
                      onPress={() => handleActivate(opt(), colIdx(), false)}
                      hoverStyle={isDisabled() ? undefined : { backgroundColor: token().controlItemBgHover }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        minHeight: 32,
                        backgroundColor: isSelected() || isActive() ? token().controlItemBgActive : "transparent",
                        cursor: isDisabled() ? "not-allowed" : "pointer",
                        opacity: isDisabled() ? 0.5 : 1,
                        direction: config.direction() === "rtl" ? "rtl" : "ltr",
                      }}
                    >
                      <If when={multiple()}>
                        <MiniCheckbox
                          checked={checkState().checked}
                          indeterminate={checkState().indeterminate}
                          disabled={isDisabled()}
                          onPress={() => toggleMultiOption(opt(), prefixPath())}
                        />
                      </If>
                      <View style={{ flex: 1, marginRight: showExpand() ? 8 : 0 }}>
                        {props.optionRender
                          ? renderNode(props.optionRender(opt()), {
                              fontSize: token().fontSize,
                              color: isDisabled() ? token().colorTextDisabled : token().colorText,
                              fontWeight: isSelected() ? "600" : "400",
                            })
                          : renderNode(getOptLabel(opt(), fn()), {
                              fontSize: token().fontSize,
                              color: isDisabled() ? token().colorTextDisabled : token().colorText,
                              fontWeight: isSelected() ? "600" : "400",
                            })}
                      </View>
                      <If when={isLoading()}>
                        {props.loadingIcon ?? <Icon name="loading" size={12} color={token().colorPrimary} spin />}
                      </If>
                      <If when={!isLoading() && showExpand()}>
                        {props.expandIcon ?? (
                          <Icon
                            name={config.direction() === "rtl" ? "left" : "right"}
                            size={12}
                            color={token().colorTextSecondary}
                          />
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

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const fn = computed(() => getFieldNames(props.fieldNames));

  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = (): VariantType => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "borderless";
    return config.variant() ?? "outlined";
  };
  const mergedStatus = (): ValidateStatus => {
    if (props.status) return props.status;
    return formCtx.status();
  };

  const controlHeight = () => {
    const s = mergedSize();
    if (s === "small") return token().controlHeightSM;
    if (s === "large") return token().controlHeightLG;
    return token().controlHeight;
  };
  const fontSize = () => (mergedSize() === "large" ? token().fontSizeLG : token().fontSize);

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

  const searchText = signal("");
  const hovered = signal(false);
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
  };

  const removeMultiTag = (target: CascaderSingleValue) => {
    if (mergedDisabled()) return;
    const next = multiValues().filter((p) => !samePath(p, target));
    const opts = next.map((p) => findPathOptions(props.options ?? [], p, fn()));
    handleChange(next, opts);
  };

  const displaySingleNode = computed<JSX.Element>(() => {
    const sv = singleValue();
    if (sv.length === 0) return null;
    const opts = findPathOptions(props.options ?? [], sv, fn());
    const labels = opts.map((o) => getOptLabelText(o, fn()));
    if (props.displayRender) {
      return renderNode(props.displayRender(labels, opts), { fontSize: fontSize(), color: token().colorText });
    }
    return (
      <Text style={{ fontSize: fontSize(), color: mergedDisabled() ? token().colorTextDisabled : token().colorText, numberOfLines: 1 }}>
        {labels.join(" / ")}
      </Text>
    );
  });

  const visibleTags = computed(() => {
    const all = multiValues();
    const max = typeof props.maxTagCount === "number" ? props.maxTagCount : all.length;
    return {
      shown: all.slice(0, max),
      omitted: Math.max(0, all.length - max),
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

  const borderColor = () => {
    const st = mergedStatus();
    if (mergedVariant() === "borderless") return "transparent";
    if (st === "error") return token().colorError;
    if (st === "warning") return token().colorWarning;
    if (open()) return token().colorPrimary;
    if (hovered() && !mergedDisabled()) return token().colorPrimaryHover;
    if (mergedVariant() === "filled") return "transparent";
    return token().colorBorder;
  };

  const bgColor = () => {
    if (mergedDisabled()) return token().colorBgContainerDisabled;
    if (mergedVariant() === "filled") return hovered() ? token().colorFillSecondary : token().colorFillTertiary;
    if (mergedVariant() === "borderless" || mergedVariant() === "underlined") return "transparent";
    return token().colorBgContainer;
  };

  const renderMenu = () => {
    const showSearch = Boolean(props.showSearch);
    const hasQuery = showSearch && searchText().trim().length > 0;
    const content = (
      <View
        style={{
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          boxShadow: token().boxShadowSecondary,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: token().colorBorderSecondary,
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
                  <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                    {locale().Empty.description}
                  </Text>
                </View>
              }
            >
              <Each of={searchResults()} key={(item) => pathKey(item.path)}>
                {(entry) => {
                  const cfg = (): CascaderSearchConfig => (typeof props.showSearch === "object" ? props.showSearch : {});
                  return (
                    <View
                      onPress={() => {
                        if (entry().disabled) return;
                        if (props.multiple) {
                          const exists = multiValues().some((p) => samePath(p, entry().path));
                          const next = exists
                            ? multiValues().filter((p) => !samePath(p, entry().path))
                            : [...multiValues(), entry().path];
                          const nextOpts = next.map((p) => findPathOptions(props.options ?? [], p, fn()));
                          handleChange(next, nextOpts);
                        } else {
                          handleChange(entry().path, entry().options);
                          setOpen(false);
                        }
                      }}
                      hoverStyle={entry().disabled ? undefined : { backgroundColor: token().controlItemBgHover }}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        opacity: entry().disabled ? 0.5 : 1,
                        cursor: entry().disabled ? "not-allowed" : "pointer",
                      }}
                    >
                      {cfg().render
                        ? renderNode(
                            cfg().render!({
                              inputValue: searchText(),
                              path: entry().options,
                              fieldNames: fn(),
                            }),
                            { fontSize: token().fontSize, color: token().colorText },
                          )
                        : (
                          <Text style={{ fontSize: token().fontSize, color: token().colorText, numberOfLines: 1 }}>
                            {entry().options.map((o) => getOptLabelText(o, fn())).join(" / ")}
                          </Text>
                        )}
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
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => setOpen(!open())}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          minHeight: controlHeight(),
          paddingHorizontal: mergedSize() === "small" ? 8 : 11,
          paddingVertical: props.multiple ? 2 : 0,
          borderRadius: mergedVariant() === "underlined" ? 0 : token().borderRadius,
          backgroundColor: bgColor(),
          borderWidth: mergedVariant() === "underlined" ? 0 : 1,
          borderBottomWidth: mergedVariant() === "borderless" ? 0 : 1,
          borderStyle: "solid",
          borderColor: borderColor(),
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
          minWidth: 160,
          gap: 4,
        },
        props.style,
        semantic().styles.root,
      )}
    >
      <If when={props.prefix !== undefined}>
        <View class={semantic().classes.prefix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.prefix)}>
          {renderNode(props.prefix, { fontSize: fontSize(), color: token().colorTextSecondary })}
        </View>
      </If>

      <View
        class={semantic().classes.content}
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
              const labelText = () =>
                findPathOptions(props.options ?? [], tagPath(), fn())
                  .map((o) => getOptLabelText(o, fn()))
                  .join(" / ");
              return (
                <View
                  class={semantic().classes.item}
                  style={mergeStyles(
                    {
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: token().colorFillSecondary,
                      borderRadius: token().borderRadiusSM,
                      paddingHorizontal: 6,
                      height: mergedSize() === "small" ? 18 : mergedSize() === "large" ? 28 : 22,
                      gap: 4,
                    },
                    semantic().styles.item,
                  )}
                >
                  <Text
                    style={{ fontSize: token().fontSizeSM, color: mergedDisabled() ? token().colorTextDisabled : token().colorText, numberOfLines: 1 }}
                  >
                    {labelText()}
                  </Text>
                  <If when={!mergedDisabled()}>
                    <View
                      class={semantic().classes.itemRemove}
                      onPress={() => removeMultiTag(tagPath())}
                      style={mergeStyles({ padding: 1, cursor: "pointer" }, semantic().styles.itemRemove)}
                    >
                      <Icon name="close" size={10} color={token().colorTextSecondary} />
                    </View>
                  </If>
                </View>
              );
            }}
          </Each>
          <If when={visibleTags().omitted > 0}>
            <View
              style={{
                backgroundColor: token().colorFillSecondary,
                borderRadius: token().borderRadiusSM,
                paddingHorizontal: 6,
                height: mergedSize() === "small" ? 18 : 22,
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: token().fontSizeSM, color: token().colorText }}>
                {`+${visibleTags().omitted}...`}
              </Text>
            </View>
          </If>
        </If>
      </View>

      <If
        when={canClear() && hovered()}
        else={
          <View class={semantic().classes.suffix} style={mergeStyles({ flexShrink: 0 }, semantic().styles.suffix)}>
            {props.suffix ?? props.suffixIcon ?? (
              <Icon
                name={props.showSearch && open() ? "search" : open() ? "up" : "down"}
                size={12}
                color={token().colorTextQuaternary}
              />
            )}
          </View>
        }
      >
        <View
          class={semantic().classes.clear}
          onPress={() => handleClear()}
          style={mergeStyles({ flexShrink: 0, cursor: "pointer" }, semantic().styles.clear)}
        >
          {(typeof props.allowClear === "object" && props.allowClear.clearIcon) || (
            <Icon name="close-circle-filled" size={14} color={token().colorTextQuaternary} />
          )}
        </View>
      </If>

      <PopupOverlay
        open={open()}
        anchor={triggerRef}
        placement={props.placement ?? "bottomLeft"}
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
