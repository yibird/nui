import { Button, Input as BaseInput } from "nsh/base";
import { Scroll, Text, View, computed, signal } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { PopupOverlay, type AntdPlacement } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import {
  buildTreeMap,
  collectAllTreeKeys,
  computeCascadeCheck,
  flattenVisibleTree,
  getDisplayCheckedKeys,
  getTreeNodeChildren,
  getTreeNodeKey,
  type CheckedStrategy,
  type TreeFieldNames,
  type TreeKey,
  type TreeNodeBase,
} from "../_utils/tree";
import { useToken } from "../../theme";
import { normalizeSize, useConfig, useLocale, type SizeType, type VariantType } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { Icon } from "../icon";

export const SHOW_ALL: CheckedStrategy = "SHOW_ALL";
export const SHOW_PARENT: CheckedStrategy = "SHOW_PARENT";
export const SHOW_CHILD: CheckedStrategy = "SHOW_CHILD";

export interface TreeSelectDataNode extends TreeNodeBase {
  value?: TreeKey;
  title?: JSX.Element;
  label?: JSX.Element;
  key?: TreeKey;
  children?: TreeSelectDataNode[];
  disabled?: boolean;
  disableCheckbox?: boolean;
  selectable?: boolean;
  checkable?: boolean;
  isLeaf?: boolean;
}

export interface TreeSelectLabeledValue {
  value: TreeKey;
  label?: JSX.Element;
}

export type TreeSelectValue =
  | TreeKey
  | TreeKey[]
  | TreeSelectLabeledValue
  | TreeSelectLabeledValue[]
  | undefined;

export type TreeSelectSemanticName =
  | "root"
  | "prefix"
  | "input"
  | "suffix"
  | "content"
  | "placeholder"
  | "item"
  | "itemContent"
  | "itemRemove";

export interface TreeSelectProps {
  treeData?: TreeSelectDataNode[];
  fieldNames?: TreeFieldNames;
  value?: TreeSelectValue;
  defaultValue?: TreeSelectValue;
  multiple?: boolean;
  treeCheckable?: boolean;
  treeCheckStrictly?: boolean;
  showCheckedStrategy?: CheckedStrategy;
  showSearch?: boolean;
  searchValue?: string;
  filterTreeNode?: boolean | ((inputValue: string, treeNode: TreeSelectDataNode) => boolean);
  treeNodeFilterProp?: string;
  treeDefaultExpandAll?: boolean;
  treeDefaultExpandedKeys?: TreeKey[];
  treeExpandedKeys?: TreeKey[];
  treeLine?: boolean | { showLeafIcon?: boolean };
  allowClear?: boolean | { clearIcon?: JSX.Element };
  disabled?: boolean;
  size?: SizeType;
  variant?: VariantType;
  /** @deprecated Use `variant` instead. */
  bordered?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  placeholder?: string;
  maxTagCount?: number | "responsive";
  placement?: AntdPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  notFoundContent?: JSX.Element;
  popupMatchSelectWidth?: boolean | number;
  popupRender?: (menu: JSX.Element) => JSX.Element;
  popupStyle?: StyleProp<ViewStyle>;
  switcherIcon?: JSX.Element;
  treeTitleRender?: (node: TreeSelectDataNode) => JSX.Element;
  tagRender?: (info: { label: JSX.Element; value: TreeKey; disabled?: boolean; onClose: () => void }) => JSX.Element;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
  suffixIcon?: JSX.Element;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TreeSelectProps, TreeSelectSemanticName>;
  styles?: SemanticStylesType<TreeSelectProps, TreeSelectSemanticName, ViewStyle>;
  onChange?: (value: TreeSelectValue, labelList: JSX.Element[], extra?: { checked?: boolean; triggerValue?: TreeKey }) => void;
  onSelect?: (value: TreeKey, node: TreeSelectDataNode) => void;
  onDeselect?: (value: TreeKey, node: TreeSelectDataNode) => void;
  onSearch?: (value: string) => void;
  onTreeExpand?: (expandedKeys: TreeKey[]) => void;
  onOpenChange?: (open: boolean) => void;
  onDropdownVisibleChange?: (open: boolean) => void;
  onClear?: () => void;
  children?: JSX.Element;
}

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

/** Placeholder node component for API parity with antdv-next `<TreeSelect.TreeNode>`. */
export function TreeSelectNode(_props: TreeSelectDataNode): JSX.Element {
  return null;
}

function TreeSelectComponent(props: TreeSelectProps): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const fn = computed(() => getEffectiveFieldNames(props.fieldNames));
  const treeData = () => props.treeData ?? [];

  const isMulti = () => Boolean(props.multiple || props.treeCheckable);
  const strategy = (): CheckedStrategy => props.showCheckedStrategy ?? SHOW_CHILD;
  const mergedSize = () => normalizeSize(props.size ?? config.componentSize());
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedVariant = (): VariantType => {
    if (props.variant) return props.variant;
    if (props.bordered === false) return "borderless";
    return config.variant() ?? "outlined";
  };
  const mergedStatus = (): ValidateStatus => (props.status ? props.status : formCtx.status());

  const controlHeight = () => {
    const s = mergedSize();
    if (s === "small") return token().controlHeightSM;
    if (s === "large") return token().controlHeightLG;
    return token().controlHeight;
  };
  const fontSize = () => (mergedSize() === "large" ? token().fontSizeLG : token().fontSize);

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [mergedValue, setMergedValue] = useMergedState<TreeSelectValue>(undefined, {
    value: () => {
      if (props.value !== undefined) return props.value;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        if (isMulti()) return Array.isArray(fv) ? (fv as TreeSelectValue) : [];
        return fv as TreeSelectValue;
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
  const triggerWidth = signal(220);
  let triggerRef: ViewRef | null = null;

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
    for (const [k, node] of map.entries()) {
      if (node.childrenKeys.length > 0) {
        const all = node.childrenKeys.every((ck) => expanded.has(ck));
        const any = node.childrenKeys.some((ck) => expanded.has(ck) || half.has(ck));
        if (all) {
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

  const displayKeys = computed<TreeKey[]>(() => {
    if (!props.treeCheckable || props.treeCheckStrictly) return selectedKeys();
    return getDisplayCheckedKeys(treeData(), Array.from(cascadeInfo().checked), strategy(), fn());
  });

  const filteredResult = computed(() =>
    filterTreeData(treeData(), searchText(), fn(), props.filterTreeNode, props.treeNodeFilterProp),
  );

  const visibleRows = computed(() => {
    const effExpanded = searchText().trim()
      ? Array.from(new Set([...expandedKeys(), ...filteredResult().expandKeys]))
      : expandedKeys();
    return flattenVisibleTree(filteredResult().filtered, effExpanded, fn());
  });

  const labelsForKeys = (keys: TreeKey[]): JSX.Element[] =>
    keys.map((k) => {
      const node = treeMap().get(k);
      return node ? getNodeTitle(node.data, fn()) : String(k);
    });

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

  const handleToggleNode = (node: TreeSelectDataNode, key: TreeKey) => {
    if (mergedDisabled() || node.disabled) return;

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
        if (willCheck) props.onSelect?.(key, node);
        else props.onDeselect?.(key, node);
        return;
      }
      const currentlyChecked = cascadeInfo().checked.has(key);
      const willCheck = !currentlyChecked;
      const res = computeCascadeCheck(
        treeData(),
        Array.from(cascadeInfo().checked),
        key,
        willCheck,
        fn(),
      );
      const nextDisplay = getDisplayCheckedKeys(treeData(), res.checkedKeys, strategy(), fn());
      commitChange(nextDisplay, nextDisplay, willCheck, key);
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
      commitChange(nextKeys, nextKeys, willSelect, key);
      if (willSelect) props.onSelect?.(key, node);
      else props.onDeselect?.(key, node);
      return;
    }

    commitChange(key, [key], true, key);
    props.onSelect?.(key, node);
    setOpen(false);
  };

  const handleRemoveTag = (key: TreeKey) => {
    if (mergedDisabled()) return;
    const node = treeMap().get(key)?.data;
    if (props.treeCheckable && !props.treeCheckStrictly) {
      const res = computeCascadeCheck(treeData(), Array.from(cascadeInfo().checked), key, false, fn());
      const nextDisplay = getDisplayCheckedKeys(treeData(), res.checkedKeys, strategy(), fn());
      commitChange(nextDisplay, nextDisplay, false, key);
      if (node) props.onDeselect?.(key, node);
      return;
    }
    const nextKeys = selectedKeys().filter((k) => k !== key);
    const nextVal = props.treeCheckStrictly
      ? nextKeys.map((k) => {
          const n = treeMap().get(k);
          return { value: k, label: n ? getNodeTitle(n.data, fn()) : String(k) };
        })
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
    const max = typeof props.maxTagCount === "number" ? props.maxTagCount : all.length;
    return {
      shown: all.slice(0, max),
      omitted: Math.max(0, all.length - max),
    };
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
          minWidth: 200,
          backgroundColor: token().colorBgElevated,
          borderRadius: token().borderRadiusLG,
          boxShadow: token().boxShadowSecondary,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: token().colorBorderSecondary,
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
                  expandedKeys().includes(row().key) ||
                  (Boolean(searchText().trim()) && filteredResult().expandKeys.includes(row().key));
                const isChecked = () => cascadeInfo().checked.has(row().key);
                const isHalf = () => cascadeInfo().half.has(row().key);
                const isSelectedSingle = () => !isMulti() && selectedKeys().includes(row().key);
                const showCheckbox = () => Boolean(props.treeCheckable && row().data.checkable !== false);
                const isRowDisabled = () => Boolean(mergedDisabled() || row().disabled);

                return (
                  <View
                    onPress={() => handleToggleNode(row().data, row().key)}
                    hoverStyle={isRowDisabled() ? undefined : { backgroundColor: token().controlItemBgHover }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      minHeight: 30,
                      paddingRight: 10,
                      paddingLeft: 8 + row().level * 18,
                      paddingVertical: 4,
                      backgroundColor: isSelectedSingle() || (!props.treeCheckable && isChecked())
                        ? token().controlItemBgActive
                        : "transparent",
                      opacity: isRowDisabled() ? 0.5 : 1,
                      cursor: isRowDisabled() ? "not-allowed" : "pointer",
                      position: "relative",
                    }}
                  >
                    <If when={props.treeLine && row().level > 0}>
                      <View
                        style={{
                          position: "absolute",
                          left: 8 + (row().level - 1) * 18 + 9,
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
                        <View style={{ width: 20, height: 20, alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <If when={props.treeLine && typeof props.treeLine === "object" && props.treeLine.showLeafIcon !== false}>
                            <Icon name="file" size={12} color={token().colorTextSecondary} />
                          </If>
                        </View>
                      }
                    >
                      <View
                        onPress={() => toggleExpand(row().key)}
                        style={{ width: 20, height: 20, alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer" }}
                      >
                        {props.switcherIcon ?? (
                          <Icon
                            name={isExpanded() ? "caret-down" : "caret-down"}
                            size={10}
                            color={token().colorTextSecondary}
                            rotate={isExpanded() ? 0 : -90}
                          />
                        )}
                      </View>
                    </If>

                    <If when={showCheckbox()}>
                      <TreeCheckbox
                        checked={isChecked()}
                        indeterminate={isHalf()}
                        disabled={isRowDisabled() || Boolean(row().data.disableCheckbox)}
                        onPress={() => handleToggleNode(row().data, row().key)}
                      />
                    </If>

                    <View style={{ flex: 1 }}>
                      {props.treeTitleRender
                        ? renderNode(props.treeTitleRender(row().data), {
                            fontSize: token().fontSize,
                            color: isRowDisabled() ? token().colorTextDisabled : token().colorText,
                          })
                        : renderNode(getNodeTitle(row().data, fn()), {
                            fontSize: token().fontSize,
                            color: isRowDisabled() ? token().colorTextDisabled : token().colorText,
                            fontWeight: isSelectedSingle() ? "600" : "400",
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
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      onLayout={(e) => {
        if (e.bounds.size.width > 0) triggerWidth.set(e.bounds.size.width);
      }}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onPress={() => setOpen(!open())}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "center",
          minHeight: controlHeight(),
          paddingHorizontal: mergedSize() === "small" ? 8 : 11,
          paddingVertical: isMulti() ? 2 : 0,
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

        <If when={!isMulti() && hasValue()}>
          {() => {
            const k = displayKeys()[0];
            const node = treeMap().get(k)?.data;
            const title = node ? getNodeTitle(node, fn()) : String(k);
            return renderNode(title, {
              fontSize: fontSize(),
              color: mergedDisabled() ? token().colorTextDisabled : token().colorText,
            });
          }}
        </If>

        <If when={isMulti() && hasValue()}>
          <Each of={visibleTags().shown} key={(k) => String(k)}>
            {(k) => {
              const title = () => {
                const node = treeMap().get(k())?.data;
                return node ? getNodeTitle(node, fn()) : String(k());
              };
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
                      backgroundColor: token().colorFillSecondary,
                      borderRadius: token().borderRadiusSM,
                      paddingHorizontal: 6,
                      height: mergedSize() === "small" ? 18 : mergedSize() === "large" ? 28 : 22,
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
                      class={semantic().classes.itemRemove}
                      onPress={() => handleRemoveTag(k())}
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
        <View onPress={() => handleClear()} style={{ flexShrink: 0, cursor: "pointer" }}>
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
