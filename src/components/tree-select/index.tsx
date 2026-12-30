import { Button, Input as BaseInput } from "nsh/base";
import { Animated, Scroll, Text, View, cleanup, computed, context, createAnimatedValue, effect, signal } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef } from "nsh";
import { EASE_IN_OUT } from "../_constant/motion";
import { useMergedState } from "../_hooks";
import { getControlFrameStyle, motionDuration, PopupOverlay, resolveControlFontSize, resolveControlHeight, resolveControlRadius, resolveControlStatus, resolveControlVariant } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { buildTreeMap, collectAllTreeKeys, computeCascadeCheck, flattenVisibleTree, getDisplayCheckedKeys, getTreeNodeChildren, type CheckedStrategy, type TreeFieldNames, type TreeKey } from "../_utils/tree";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { CaretDown, Check, CloseCircleFilled, Close, Down, File, renderTintedNode, Search, Up } from "../_icons";
import type { TreeSelectDataNode, TreeSelectLabeledValue, TreeSelectValue, TreeSelectProps } from "./types";

export type { TreeSelectDataNode, TreeSelectLabeledValue, TreeSelectValue, TreeSelectSemanticName, TreeSelectProps } from "./types";

export const SHOW_ALL: CheckedStrategy = "SHOW_ALL";
export const SHOW_PARENT: CheckedStrategy = "SHOW_PARENT";
export const SHOW_CHILD: CheckedStrategy = "SHOW_CHILD";

function getEffectiveFieldNames(fn?: TreeFieldNames): TreeFieldNames {
  return {
    key: fn?.key ?? fn?.value ?? "value",
    title: fn?.title ?? fn?.label ?? "title",
    children: fn?.children ?? "children",
    value: fn?.value ?? fn?.key ?? "value",
    label: fn?.label ?? fn?.title ?? "title",
  };
}

function getNodeValue(node: TreeSelectDataNode, fn: TreeFieldNames): TreeKey {
  const vk = fn.value ?? "value";
  const kk = fn.key ?? "key";
  return (node[vk] ?? node[kk] ?? node.value ?? node.key ?? "") as TreeKey;
}

function getNodeTitle(node: TreeSelectDataNode, fn: TreeFieldNames): JSX.Element {
  const tk = fn.title ?? "title";
  const lk = fn.label ?? "label";
  return (node[tk] ?? node[lk] ?? node.title ?? node.label ?? String(getNodeValue(node, fn))) as JSX.Element;
}

function getNodeText(node: TreeSelectDataNode, fn: TreeFieldNames, prop?: string): string {
  if (prop && node[prop] !== undefined) return String(node[prop]);
  const t = getNodeTitle(node, fn);
  if (typeof t === "string" || typeof t === "number") return String(t);
  return String(getNodeValue(node, fn));
}

function extractRawKey(item: TreeKey | TreeSelectLabeledValue): TreeKey {
  return typeof item === "object" && item !== null ? item.value : item;
}

function normalizeToKeys(val: TreeSelectValue): TreeKey[] {
  if (val === undefined || val === null) return [];
  if (Array.isArray(val)) return val.map(extractRawKey);
  return [extractRawKey(val)];
}

function filterTreeData(
  nodes: TreeSelectDataNode[],
  query: string,
  fn: TreeFieldNames,
  filterFn?: boolean | ((input: string, node: TreeSelectDataNode) => boolean),
  filterProp?: string,
): { filtered: TreeSelectDataNode[]; expandKeys: TreeKey[] } {
  const q = query.trim().toLowerCase();
  if (!q || filterFn === false) return { filtered: nodes, expandKeys: [] };
  const expandKeys: TreeKey[] = [];

  const matchNode = (node: TreeSelectDataNode): boolean => {
    if (typeof filterFn === "function") return filterFn(query, node);
    return getNodeText(node, fn, filterProp).toLowerCase().includes(q);
  };

  const walk = (list: TreeSelectDataNode[]): TreeSelectDataNode[] => {
    const out: TreeSelectDataNode[] = [];
    for (const n of list) {
      const kids = getTreeNodeChildren(n, fn) as TreeSelectDataNode[];
      const matchedKids = kids.length > 0 ? walk(kids) : [];
      if (matchNode(n) || matchedKids.length > 0) {
        if (matchedKids.length > 0) expandKeys.push(getNodeValue(n, fn));
        out.push(kids.length > 0 && matchedKids.length > 0 ? { ...n, [fn.children ?? "children"]: matchedKids } : n);
      }
    }
    return out;
  };

  return { filtered: walk(nodes), expandKeys };
}

function TreeCheckbox(props: {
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
        marginRight: 6,
      }}
    >
      <If when={props.checked}>
        <Check size={11} strokeWidth={2.5} color={props.disabled ? token().colorTextDisabled : token().colorTextLightSolid} />
      </If>
      <If when={!props.checked && props.indeterminate}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 1,
            backgroundColor: props.disabled ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
    </Button>
  );
}

interface TreeSelectNodeCollector {
  register: (node: TreeSelectDataNode) => () => void;
}

const TreeSelectCollectionContext = context<TreeSelectNodeCollector | null>(null);

function TreeSelectCaret(props: { expanded: () => boolean; color: () => string; motion: () => boolean }): JSX.Element {
  const rot = createAnimatedValue(props.expanded() ? 0 : -90);
  let anim: { start: () => void; stop: () => void } | null = null;
  effect(() => {
    const target = props.expanded() ? 0 : -90;
    anim?.stop();
    if (!props.motion()) {
      rot.set(target);
      return;
    }
    anim = Animated.timing(rot, { toValue: target, duration: 300, easing: EASE_IN_OUT });
    anim.start();
  });
  cleanup(() => anim?.stop());
  return (
    <View style={{ transform: [{ rotate: rot.interpolate({ inputRange: [-90, 0], outputRange: ["-90deg", "0deg"] }) }] }}>
      <CaretDown size={10} color={props.color()} />
    </View>
  );
}

/** Declarative tree node component for API parity with antdv-next `<TreeSelect.TreeNode>`. */
export function TreeSelectNode(props: TreeSelectDataNode): JSX.Element {
  const parent = TreeSelectCollectionContext();
  if (!parent) return null;
  const kids = signal<TreeSelectDataNode[]>([]);
  const childCollector: TreeSelectNodeCollector = {
    register: (n) => {
      kids.update((prev) => [...prev, n]);
      return () => kids.update((prev) => prev.filter((item) => item !== n));
    },
  };
  const { children, ...rest } = props;
  const entry: TreeSelectDataNode = {
    ...rest,
    get children() {
      return kids().length > 0 ? kids() : undefined;
    },
  };
  cleanup(parent.register(entry));
  if (children !== undefined) {
    return (
      <TreeSelectCollectionContext.Provider value={childCollector}>
        <View style={{ display: "none" }}>{children as unknown as JSX.Element}</View>
      </TreeSelectCollectionContext.Provider>
    );
  }
  return null;
}

function TreeSelectComponent(props: TreeSelectProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();
  if (formCtx.registerFeedbackHost) {
    cleanup(formCtx.registerFeedbackHost());
  }
  const isRtl = () => config.direction() === "rtl";
  const childNodes = signal<TreeSelectDataNode[]>([]);
  const nodeCollector: TreeSelectNodeCollector = {
    register: (n) => {
      childNodes.update((prev) => [...prev, n]);
      return () => childNodes.update((prev) => prev.filter((item) => item !== n));
    },
  };

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const fn = computed(() => getEffectiveFieldNames(props.fieldNames));
  const treeData = () => (props.treeData !== undefined ? props.treeData : childNodes());

  const isMulti = () => Boolean(props.multiple || props.treeCheckable);
  const strategy = (): CheckedStrategy => props.showCheckedStrategy ?? SHOW_CHILD;
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = () => resolveControlVariant(props.variant, props.bordered, config.variant());
  const mergedStatus = (): ValidateStatus => resolveControlStatus(props.status, formCtx.status());

  const controlHeight = () => resolveControlHeight(mergedSize(), token());
  const fontSize = () => resolveControlFontSize(mergedSize(), token());

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<TreeSelectValue>(undefined, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        if (isMulti()) return Array.isArray(fv) ? (fv as TreeSelectValue) : [];
        return (fv === undefined ? null : fv) as TreeSelectValue;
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
    },
  });

  const [searchText, setSearchText] = useMergedState<string>("", {
    value: () => props.searchValue,
    onChange: (val) => props.onSearch?.(val),
  });

  const initialExpanded = () => {
    if (props.treeDefaultExpandedKeys) return props.treeDefaultExpandedKeys;
    if (props.treeDefaultExpandAll) return collectAllTreeKeys(treeData(), fn());
    return [];
  };

  const [expandedKeys, setExpandedKeys] = useMergedState<TreeKey[]>(initialExpanded, {
    value: () => props.treeExpandedKeys,
    onChange: (keys) => props.onTreeExpand?.(keys),
  });

  const hovered = signal(false);
  const focused = signal(false);
  const clearHovered = signal(false);
  const contentWidth = signal(0);
  let suppressNextPress = false;
  const triggerWidth = signal(220);
  let triggerRef: ViewRef | null = null;
  let didAutoExpand = false;

  effect(() => {
    const td = treeData();
    if (
      !didAutoExpand &&
      props.treeDefaultExpandAll &&
      !props.treeDefaultExpandedKeys &&
      props.treeExpandedKeys === undefined &&
      td.length > 0
    ) {
      didAutoExpand = true;
      setExpandedKeys(collectAllTreeKeys(td, fn()));
    }
  });

  const setOpen = (next: boolean) => {
    if (mergedDisabled() && next) return;
    setOpenState(next);
    if (!next) {
      setSearchText("");
      formCtx.onFieldBlur?.();
    }
  };

  const treeMap = computed(() => buildTreeMap(treeData(), fn()));

  const selectedKeys = computed<TreeKey[]>(() => normalizeToKeys(mergedValue()));
  const selectedKeySet = computed<Set<TreeKey>>(() => new Set(selectedKeys()));
  const expandedKeySet = computed<Set<TreeKey>>(() => new Set(expandedKeys()));

  // Compute full checked + halfChecked keys for cascade checkbox rendering
  const cascadeInfo = computed<{ checked: Set<TreeKey>; half: Set<TreeKey> }>(() => {
    const raw = selectedKeys();
    if (!props.treeCheckable || props.treeCheckStrictly) {
      return { checked: new Set(raw), half: new Set() };
    }
    // Expand raw keys according to strategy into full checked set
    const map = treeMap();
    const expanded = new Set<TreeKey>(raw);
    const addSub = (k: TreeKey) => {
      const n = map.get(k);
      if (!n) return;
      if (!n.data.disabled && !n.data.disableCheckbox) expanded.add(k);
      for (const ck of n.childrenKeys) addSub(ck);
    };
    for (const k of raw) addSub(k);

    const half = new Set<TreeKey>();
    const entries = Array.from(map.entries());
    for (let idx = entries.length - 1; idx >= 0; idx -= 1) {
      const [k, node] = entries[idx]!;
      if (node.childrenKeys.length > 0) {
        let enabledCount = 0;
        let all = true;
        let any = false;
        for (let i = 0; i < node.childrenKeys.length; i += 1) {
          const ck = node.childrenKeys[i]!;
          const isCkChecked = expanded.has(ck);
          if (isCkChecked || half.has(ck)) any = true;
          const c = map.get(ck);
          if (c && !c.data.disabled && !c.data.disableCheckbox) {
            enabledCount += 1;
            if (!isCkChecked) all = false;
          }
        }
        if (enabledCount > 0 && all) {
          expanded.add(k);
          half.delete(k);
        } else if (any) {
          expanded.delete(k);
          half.add(k);
        }
      }
    }
    return { checked: expanded, half };
  });

  const checkedKeyList = computed<TreeKey[]>(() => Array.from(cascadeInfo().checked));

  const displayKeys = computed<TreeKey[]>(() => {
    if (!props.treeCheckable || props.treeCheckStrictly) return selectedKeys();
    return getDisplayCheckedKeys(treeData(), checkedKeyList(), strategy(), fn(), treeMap());
  });

  const filteredResult = computed(() =>
    filterTreeData(treeData(), searchText(), fn(), props.filterTreeNode, props.treeNodeFilterProp),
  );
  const filteredExpandKeySet = computed<Set<TreeKey>>(() => new Set(filteredResult().expandKeys));

  const visibleRows = computed(() => {
    const effExpanded = searchText().trim()
      ? new Set([...expandedKeys(), ...filteredResult().expandKeys])
      : expandedKeySet();
    return flattenVisibleTree(filteredResult().filtered, effExpanded, fn());
  });

  const customLabelMap = computed<Map<TreeKey, JSX.Element>>(() => {
    const map = new Map<TreeKey, JSX.Element>();
    const v = mergedValue();
    const list = Array.isArray(v) ? v : v !== undefined && v !== null ? [v] : [];
    for (const item of list) {
      if (typeof item === "object" && item !== null && "value" in item && item.label !== undefined) {
        map.set(item.value, item.label);
      }
    }
    return map;
  });

  const labelForKey = (k: TreeKey): JSX.Element => {
    const custom = customLabelMap().get(k);
    if (custom !== undefined) return custom;
    const node = treeMap().get(k);
    return node ? getNodeTitle(node.data, fn()) : String(k);
  };

  const labelsForKeys = (keys: TreeKey[]): JSX.Element[] => keys.map(labelForKey);

  const commitChange = (nextVal: TreeSelectValue, keys: TreeKey[], checked?: boolean, triggerValue?: TreeKey) => {
    if (!isFormBound()) setMergedValue(nextVal);
    props.onChange?.(nextVal, labelsForKeys(keys), { checked, triggerValue });
    formCtx.onFieldChange?.(nextVal);
  };

  const toggleExpand = (key: TreeKey) => {
    const cur = new Set(expandedKeys());
    if (cur.has(key)) cur.delete(key);
    else cur.add(key);
    setExpandedKeys(Array.from(cur));
  };

  const handleToggleNode = (node: TreeSelectDataNode, key: TreeKey, rowDisabled = false) => {
    if (mergedDisabled() || rowDisabled || node.disabled) return;

    if (props.treeCheckable) {
      if (node.disableCheckbox) return;
      if (props.treeCheckStrictly) {
        const cur = new Set(selectedKeys());
        const willCheck = !cur.has(key);
        if (willCheck) cur.add(key);
        else cur.delete(key);
        const nextKeys = Array.from(cur);
        const nextVal: TreeSelectLabeledValue[] = nextKeys.map((k) => {
          const n = treeMap().get(k);
          return { value: k, label: n ? getNodeTitle(n.data, fn()) : String(k) };
        });
        commitChange(nextVal, nextKeys, willCheck, key);
        if (props.autoClearSearchValue !== false && props.searchValue === undefined && searchText().length > 0) {
          setSearchText("");
        }
        if (willCheck) props.onSelect?.(key, node);
        else props.onDeselect?.(key, node);
        return;
      }
      const currentlyChecked = cascadeInfo().checked.has(key);
      const willCheck = !currentlyChecked;
      const res = computeCascadeCheck(
        treeData(),
        checkedKeyList(),
        key,
        willCheck,
        fn(),
        treeMap(),
      );
      const nextDisplay = getDisplayCheckedKeys(treeData(), res.checkedKeys, strategy(), fn(), treeMap());
      const outVal: TreeSelectValue = props.labelInValue
        ? nextDisplay.map((k) => ({ value: k, label: labelForKey(k) }))
        : nextDisplay;
      commitChange(outVal, nextDisplay, willCheck, key);
      if (props.autoClearSearchValue !== false && props.searchValue === undefined && searchText().length > 0) {
        setSearchText("");
      }
      if (willCheck) props.onSelect?.(key, node);
      else props.onDeselect?.(key, node);
      return;
    }

    if (node.selectable === false) {
      if (getTreeNodeChildren(node, fn()).length > 0) toggleExpand(key);
      return;
    }

    if (props.multiple) {
      const cur = new Set(selectedKeys());
      const willSelect = !cur.has(key);
      if (willSelect) cur.add(key);
      else cur.delete(key);
      const nextKeys = Array.from(cur);
      const nextVal: TreeSelectValue = props.labelInValue
        ? nextKeys.map((k) => {
            const n = treeMap().get(k);
            return { value: k, label: n ? getNodeTitle(n.data, fn()) : String(k) };
          })
        : nextKeys;
      commitChange(nextVal, nextKeys, willSelect, key);
      if (props.autoClearSearchValue !== false && props.searchValue === undefined && searchText().length > 0) {
        setSearchText("");
      }
      if (willSelect) props.onSelect?.(key, node);
      else props.onDeselect?.(key, node);
      return;
    }

    const singleOut: TreeSelectValue = props.labelInValue
      ? { value: key, label: getNodeTitle(node, fn()) }
      : key;
    commitChange(singleOut, [key], true, key);
    props.onSelect?.(key, node);
    setOpen(false);
  };

  const handleRemoveTag = (key: TreeKey) => {
    if (mergedDisabled()) return;
    suppressNextPress = true;
    queueMicrotask(() => {
      suppressNextPress = false;
    });
    const node = treeMap().get(key)?.data;
    if (props.treeCheckable && !props.treeCheckStrictly) {
      const res = computeCascadeCheck(treeData(), Array.from(cascadeInfo().checked), key, false, fn(), treeMap());
      const nextDisplay = getDisplayCheckedKeys(treeData(), res.checkedKeys, strategy(), fn(), treeMap());
      const outVal: TreeSelectValue = props.labelInValue
        ? nextDisplay.map((k) => ({ value: k, label: labelForKey(k) }))
        : nextDisplay;
      commitChange(outVal, nextDisplay, false, key);
      if (node) props.onDeselect?.(key, node);
      return;
    }
    const nextKeys = selectedKeys().filter((k) => k !== key);
    const nextVal = props.treeCheckStrictly || props.labelInValue
      ? nextKeys.map((k) => ({ value: k, label: labelForKey(k) }))
      : nextKeys;
    commitChange(nextVal, nextKeys, false, key);
    if (node) props.onDeselect?.(key, node);
  };

  const handleClear = () => {
    const empty: TreeSelectValue = isMulti() ? [] : undefined;
    commitChange(empty, []);
    props.onClear?.();
  };

  const hasValue = () => displayKeys().length > 0;
  const canClear = () => Boolean((props.allowClear ?? false) && !mergedDisabled() && hasValue());

  const visibleTags = computed(() => {
    const all = displayKeys();
    if (props.maxTagCount === "responsive") {
      const avail = contentWidth();
      if (avail <= 0 || all.length <= 1) return { shown: all, omitted: [] as TreeKey[] };
      const reserve = 52;
      let used = 0;
      let fit = 0;
      for (const k of all) {
        const lbl = labelForKey(k);
        const s = typeof lbl === "string" || typeof lbl === "number" ? String(lbl) : String(k);
        let px = 0;
        for (const ch of s) px += ch.charCodeAt(0) > 127 ? 12 : 7;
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

  const controlRadius = () => resolveControlRadius(mergedSize(), mergedVariant(), token());
  const tagHeight = () => Math.max(14, controlHeight() - 8);

  const popupWidth = () => {
    if (typeof props.popupMatchSelectWidth === "number") return props.popupMatchSelectWidth;
    if (props.popupMatchSelectWidth === false) return undefined;
    return Math.max(200, triggerWidth());
  };

  const renderPopup = () => {
    const panel = (
      <View
        style={{
          width: popupWidth(),
          paddingVertical: 8,
          paddingHorizontal: 4,
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          boxShadow: token().boxShadowSecondary,
          overflow: "hidden",
        }}
      >
        <If when={props.showSearch}>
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
              onChange={(e) => setSearchText(e.value)}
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

        <Scroll style={{ maxHeight: 256, paddingVertical: 4 }}>
          <If
            when={visibleRows().length > 0}
            else={
              <View style={{ padding: 16, alignItems: "center" }}>
                {props.notFoundContent !== undefined
                  ? renderNode(props.notFoundContent, { fontSize: token().fontSize, color: token().colorTextDescription })
                  : (
                    <Text style={{ fontSize: token().fontSize, color: token().colorTextDescription }}>
                      {locale().Empty.description}
                    </Text>
                  )}
              </View>
            }
          >
            <Each of={visibleRows()} key={(row) => String(row.key)}>
              {(row) => {
                const isExpanded = () =>
                  expandedKeySet().has(row().key) ||
                  (Boolean(searchText().trim()) && filteredExpandKeySet().has(row().key));
                const isChecked = () => cascadeInfo().checked.has(row().key);
                const isHalf = () => cascadeInfo().half.has(row().key);
                const isSelectedSingle = () => !isMulti() && selectedKeySet().has(row().key);
                const isRowSelected = () => isSelectedSingle() || (!props.treeCheckable && isChecked());
                const showCheckbox = () => Boolean(props.treeCheckable && row().data.checkable !== false);
                const isRowDisabled = () => Boolean(mergedDisabled() || row().disabled);
                let innerPressHandled = false;

                return (
                  <View
                    onPress={() => {
                      if (innerPressHandled) {
                        innerPressHandled = false;
                        return;
                      }
                      handleToggleNode(row().data, row().key, row().disabled);
                    }}
                    hoverStyle={
                      isRowDisabled()
                        ? undefined
                        : {
                            backgroundColor: isRowSelected()
                              ? token().controlItemBgActiveHover
                              : token().controlItemBgHover,
                          }
                    }
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      minHeight: 24,
                      marginBottom: 4,
                      ...(isRtl()
                        ? { paddingLeft: 8, paddingRight: 4 + row().level * 24 }
                        : { paddingRight: 8, paddingLeft: 4 + row().level * 24 }),
                      borderRadius: token().borderRadius,
                      backgroundColor: isRowSelected()
                        ? isRowDisabled()
                          ? token().colorFillTertiary
                          : token().controlItemBgActive
                        : "transparent",
                      cursor: isRowDisabled() ? "not-allowed" : "pointer",
                      position: "relative",
                      transitionProperty: "background-color, color",
                      transitionDuration: motionDuration(token(), 200),
                    }}
                  >
                    <If when={props.treeLine && row().level > 0}>
                      <View
                        style={{
                          position: "absolute",
                          ...(isRtl()
                            ? { right: 4 + (row().level - 1) * 24 + 12 }
                            : { left: 4 + (row().level - 1) * 24 + 12 }),
                          top: 0,
                          bottom: 0,
                          width: 1,
                          backgroundColor: token().colorBorder,
                        }}
                      />
                    </If>
                    <If
                      when={!row().isLeaf}
                      else={
                        <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <If when={props.treeLine && typeof props.treeLine === "object" && props.treeLine.showLeafIcon !== false}>
                            <File size={12} color={token().colorTextSecondary} />
                          </If>
                        </View>
                      }
                    >
                      <View
                        onPress={() => {
                          innerPressHandled = true;
                          queueMicrotask(() => {
                            innerPressHandled = false;
                          });
                          toggleExpand(row().key);
                        }}
                        style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer" }}
                      >
                        {props.switcherIcon ? (
                          renderTintedNode(props.switcherIcon, () => token().colorTextSecondary)
                        ) : (
                          <TreeSelectCaret
                            expanded={isExpanded}
                            color={() => token().colorTextSecondary}
                            motion={() => token().motion !== false}
                          />
                        )}
                      </View>
                    </If>

                    <If when={showCheckbox()}>
                      <TreeCheckbox
                        checked={isChecked()}
                        indeterminate={isHalf()}
                        disabled={isRowDisabled() || Boolean(row().data.disableCheckbox)}
                        onPress={() => {
                          innerPressHandled = true;
                          queueMicrotask(() => {
                            innerPressHandled = false;
                          });
                          handleToggleNode(row().data, row().key, row().disabled);
                        }}
                      />
                    </If>

                    <View style={{ flex: 1, paddingHorizontal: 8, minHeight: 24, justifyContent: "center" }}>
                      {props.treeTitleRender
                        ? renderNode(props.treeTitleRender(row().data), {
                            fontSize: token().fontSize,
                            color: isRowDisabled() ? token().colorTextDisabled : token().colorText,
                          })
                        : renderNode(getNodeTitle(row().data, fn()), {
                            fontSize: token().fontSize,
                            color: isRowDisabled() ? token().colorTextDisabled : token().colorText,
                            fontWeight: "400",
                          })}
                    </View>
                  </View>
                );
              }}
            </Each>
          </If>
        </Scroll>
      </View>
    );
    return props.popupRender ? props.popupRender(panel) : panel;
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
      onLayout={(e) => {
        if (e.bounds.size.width > 0) triggerWidth.set(e.bounds.size.width);
      }}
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
          paddingVertical: isMulti() ? 2 : 0,
          cursor: mergedDisabled() ? "not-allowed" : "pointer",
          minWidth: 160,
          gap: 4,
          transitionProperty: "colors",
          transitionDuration: motionDuration(token(), 200),
        },
        getControlFrameStyle(token(), mergedVariant(), mergedStatus(), open() || focused(), hovered(), mergedDisabled(), controlRadius()),
        props.style,
        semantic().styles.root,
      )}
    >
      <If when={props.treeData === undefined && props.children !== undefined}>
        <TreeSelectCollectionContext.Provider value={nodeCollector}>
          <View style={{ display: "none" }}>{props.children}</View>
        </TreeSelectCollectionContext.Provider>
      </If>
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

        <If when={!isMulti() && hasValue()}>
          {() => {
            const k = displayKeys()[0];
            return renderNode(labelForKey(k), {
              fontSize: fontSize(),
              color: mergedDisabled() ? token().colorTextDisabled : token().colorText,
            });
          }}
        </If>

        <If when={isMulti() && hasValue()}>
          <Each of={visibleTags().shown} key={(k) => String(k)}>
            {(k) => {
              const title = () => labelForKey(k());
              const isItemDisabled = () => Boolean(mergedDisabled() || treeMap().get(k())?.disabled);

              return props.tagRender ? (
                props.tagRender({
                  label: title(),
                  value: k(),
                  disabled: isItemDisabled(),
                  onClose: () => handleRemoveTag(k()),
                })
              ) : (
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
                      paddingRight: isItemDisabled() ? 8 : 4,
                      height: tagHeight(),
                      gap: 4,
                    },
                    semantic().styles.item,
                  )}
                >
                  {renderNode(title(), {
                    fontSize: token().fontSizeSM,
                    color: isItemDisabled() ? token().colorTextDisabled : token().colorText,
                  })}
                  <If when={!isItemDisabled()}>
                    <View
                      role="button"
                      accessibilityLabel={`Remove ${String(title())}`}
                      class={semantic().classes.itemRemove}
                      onPress={() => handleRemoveTag(k())}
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
          style={{ flexShrink: 0, cursor: "pointer" }}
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
        {renderPopup()}
      </PopupOverlay>
    </View>
  );
}

export const TreeSelect = Object.assign(TreeSelectComponent, {
  TreeNode: TreeSelectNode,
  SHOW_ALL,
  SHOW_PARENT,
  SHOW_CHILD,
});

export default TreeSelect;
