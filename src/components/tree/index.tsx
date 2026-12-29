import { batch, cleanup, computed, Scroll, signal, View } from "nsh";
import type { JSX, TextStyle } from "nsh";
import { buildTreeMap, collectAllTreeKeys, computeCascadeCheck, flattenVisibleTree, getTreeNodeKey, type FlattenedTreeNode, type TreeFieldNames, type TreeKey, type TreeNodeBase } from "../_utils/tree";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { CaretDown, Check, File, Folder, FolderOpen, Loading, MinusSquare, PlusSquare } from "../_icons";
import { useToken } from "../../theme";
import type { DataNode, TreeNodeState, TreeProps, UseTreeConfig, UseTreeReturn, DirectoryTreeProps } from "./types";

export type { BasicDataNode, DataNode, TreeDataNode, TreeNodeState, TreeSemanticName, CheckedKeysValue, TreeProps, UseTreeConfig, UseTreeReturn, ExpandAction, DirectoryTreeProps } from "./types";

export type { TreeKey, TreeFieldNames };

export function useTree<T extends TreeNodeBase = DataNode>(config: UseTreeConfig<T> = {}): UseTreeReturn<T> {
  const data = () => config.treeData ?? [];
  const expandedKeys = signal<TreeKey[]>(
    config.defaultExpandAll ? collectAllTreeKeys(data(), config.fieldNames) : (config.defaultExpandedKeys ?? []),
  );
  const checkedKeys = signal<TreeKey[]>(config.defaultCheckedKeys ?? []);
  const halfCheckedKeys = signal<TreeKey[]>([]);
  const selectedKeys = signal<TreeKey[]>(config.defaultSelectedKeys ?? []);

  const toggleExpand = (key: TreeKey) => {
    expandedKeys.update((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const toggleCheck = (key: TreeKey, checked?: boolean) => {
    const cur = checkedKeys();
    const nextVal = checked ?? !cur.includes(key);
    if (config.checkStrictly) {
      checkedKeys.set(nextVal ? (cur.includes(key) ? cur : [...cur, key]) : cur.filter((k) => k !== key));
      halfCheckedKeys.set([]);
    } else {
      const res = computeCascadeCheck(data(), cur, key, nextVal, config.fieldNames);
      checkedKeys.set(res.checkedKeys);
      halfCheckedKeys.set(res.halfCheckedKeys);
    }
  };

  const toggleSelect = (key: TreeKey) => {
    selectedKeys.update((prev) => {
      if (config.multiple) {
        return prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      }
      return prev.includes(key) ? [] : [key];
    });
  };

  return {
    expandedKeys,
    checkedKeys,
    halfCheckedKeys,
    selectedKeys,
    setExpandedKeys: (k) => expandedKeys.set(k),
    setCheckedKeys: (k) => checkedKeys.set(k),
    setSelectedKeys: (k) => selectedKeys.set(k),
    toggleExpand,
    toggleCheck,
    toggleSelect,
    expandAll: () => expandedKeys.set(collectAllTreeKeys(data(), config.fieldNames)),
    collapseAll: () => expandedKeys.set([]),
    visibleNodes: () => flattenVisibleTree(data(), expandedKeys(), config.fieldNames),
  };
}

function TreeComponent<T extends TreeNodeBase = DataNode>(
  props: TreeProps<T> & { _isDirectory?: boolean; _expandAction?: "click" | "doubleClick" | false },
): JSX.Element {
  const { token } = useToken();

  const data = () => props.treeData ?? [];
  const treeMap = computed(() => buildTreeMap(data(), props.fieldNames));

  const initialExpanded = (): TreeKey[] => {
    if (props.defaultExpandAll) return collectAllTreeKeys(data(), props.fieldNames);
    const seed = props.defaultExpandedKeys ?? [];
    if ((props.autoExpandParent ?? true) && props.defaultExpandParent !== false && seed.length > 0) {
      const map = treeMap();
      const set = new Set<TreeKey>(seed);
      for (const k of seed) {
        let p = map.get(k)?.parentKey ?? null;
        while (p !== null) {
          set.add(p);
          p = map.get(p)?.parentKey ?? null;
        }
      }
      return Array.from(set);
    }
    return seed;
  };

  const [expandedKeys, setExpandedKeys] = useMergedState<TreeKey[]>(initialExpanded, {
    value: () => {
      if (props.expandedKeys === undefined) return undefined;
      if (props.autoExpandParent === false) return props.expandedKeys;
      const map = treeMap();
      const set = new Set<TreeKey>(props.expandedKeys);
      for (const k of props.expandedKeys) {
        let p = map.get(k)?.parentKey ?? null;
        while (p !== null) {
          set.add(p);
          p = map.get(p)?.parentKey ?? null;
        }
      }
      return Array.from(set);
    },
  });

  const [selectedKeys, setSelectedKeys] = useMergedState<TreeKey[]>([], {
    value: () => props.selectedKeys,
    defaultValue: () => props.defaultSelectedKeys,
  });

  const computeHalfChecked = (
    map: Map<TreeKey, FlattenedTreeNode<T>>,
    checked: TreeKey[],
  ): TreeKey[] => {
    const set = new Set(checked);
    const half = new Set<TreeKey>();
    const entries = Array.from(map.entries()).reverse();
    for (const [k, node] of entries) {
      if (node.childrenKeys.length === 0) continue;
      const enabledKids = node.childrenKeys.filter((ck) => {
        const c = map.get(ck);
        return c && !c.data.disabled && !c.data.disableCheckbox;
      });
      const all = enabledKids.length > 0 && enabledKids.every((ck) => set.has(ck));
      const any = node.childrenKeys.some((ck) => set.has(ck) || half.has(ck));
      if (!all && any && !set.has(k)) {
        half.add(k);
      }
    }
    return Array.from(half);
  };

  const innerChecked = signal<TreeKey[]>(props.defaultCheckedKeys ?? []);
  const initialHalfChecked = (): TreeKey[] => {
    const seed = props.defaultCheckedKeys ?? [];
    if (props.checkStrictly || seed.length === 0) return [];
    return computeHalfChecked(treeMap(), seed);
  };
  const innerHalfChecked = signal<TreeKey[]>(initialHalfChecked());
  const loadingKeys = signal<TreeKey[]>([]);
  const innerLoadedKeys = signal<TreeKey[]>([]);
  let lastClickKey: TreeKey | null = null;
  let lastClickTime = 0;
  let disposed = false;
  cleanup(() => {
    disposed = true;
  });

  const checkedList = computed<TreeKey[]>(() => {
    const ck = props.checkedKeys;
    if (ck !== undefined) {
      return Array.isArray(ck) ? ck : ck.checked;
    }
    return innerChecked();
  });

  const halfCheckedList = computed<TreeKey[]>(() => {
    const ck = props.checkedKeys;
    if (ck !== undefined) {
      if (!Array.isArray(ck)) return ck.halfChecked;
      if (props.checkStrictly) return [];
      return computeHalfChecked(treeMap(), ck);
    }
    return innerHalfChecked();
  });

  const loadedList = computed(() => props.loadedKeys ?? innerLoadedKeys());
  const expandedKeySet = computed(() => new Set(expandedKeys()));
  const selectedKeySet = computed(() => new Set(selectedKeys()));
  const checkedKeySet = computed(() => new Set(checkedList()));
  const halfCheckedKeySet = computed(() => new Set(halfCheckedList()));
  const loadingKeySet = computed(() => new Set(loadingKeys()));
  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const selectable = () => props.selectable !== false;
  const visibleNodes = computed(() => flattenVisibleTree(data(), expandedKeySet(), props.fieldNames));
  const titleField = () => props.fieldNames?.title ?? "title";

  const handleToggleExpand = (node: FlattenedTreeNode<T>) => {
    const isExp = expandedKeySet().has(node.key);
    const curExpanded = expandedKeys();
    const nextExpanded = isExp
      ? curExpanded.filter((k) => k !== node.key)
      : [...curExpanded, node.key];

    if (!isExp && props.loadData && !node.isLeaf && node.childrenKeys.length === 0 && !loadedList().includes(node.key)) {
      if (!loadingKeySet().has(node.key)) {
        loadingKeys.update((prev) => [...prev, node.key]);
        props
          .loadData(node.data as T & { key: TreeKey })
          .then(() => {
            if (disposed) return;
            const curLoaded = loadedList();
            const nextLoaded = curLoaded.includes(node.key) ? curLoaded : [...curLoaded, node.key];
            if (props.loadedKeys === undefined) innerLoadedKeys.set(nextLoaded);
            props.onLoad?.(nextLoaded, { node: node.data });
          })
          .finally(() => {
            if (!disposed) {
              loadingKeys.update((prev) => prev.filter((k) => k !== node.key));
            }
          });
      }
    }

    setExpandedKeys(nextExpanded);
    props.onExpand?.(nextExpanded, { expanded: !isExp, node: node.data });
  };

  const handleToggleCheck = (node: FlattenedTreeNode<T>) => {
    if (props.disabled || node.disabled || node.data.disableCheckbox || node.data.checkable === false) return;
    const isChecked = checkedKeySet().has(node.key);
    const nextVal = !isChecked;
    const map = treeMap();

    if (props.checkStrictly) {
      const nextKeys = nextVal
        ? checkedKeySet().has(node.key)
          ? checkedList()
          : [...checkedList(), node.key]
        : checkedList().filter((k) => k !== node.key);
      if (props.checkedKeys === undefined) {
        batch(() => {
          innerChecked.set(nextKeys);
          innerHalfChecked.set([]);
        });
      }
      const checkedNodes = nextKeys.map((k) => map.get(k)?.data).filter(Boolean) as T[];
      props.onCheck?.(
        { checked: nextKeys, halfChecked: [] },
        { checked: nextVal, node: node.data, checkedNodes, halfCheckedKeys: [] },
      );
    } else {
      const res = computeCascadeCheck(data(), checkedList(), node.key, nextVal, props.fieldNames, map);
      if (props.checkedKeys === undefined) {
        batch(() => {
          innerChecked.set(res.checkedKeys);
          innerHalfChecked.set(res.halfCheckedKeys);
        });
      }
      const checkedNodes = res.checkedKeys.map((k) => map.get(k)?.data).filter(Boolean) as T[];
      props.onCheck?.(res.checkedKeys, {
        checked: nextVal,
        node: node.data,
        checkedNodes,
        halfCheckedKeys: res.halfCheckedKeys,
      });
    }
  };

  const handleNodePress = (node: FlattenedTreeNode<T>) => {
    if (props.disabled || node.disabled) return;

    // DirectoryTree expandAction handling
    if (props._isDirectory && !node.isLeaf) {
      const action = props._expandAction ?? "click";
      const now = Date.now();
      if (action === "click") {
        handleToggleExpand(node);
      } else if (action === "doubleClick") {
        if (lastClickKey === node.key && now - lastClickTime < 350) {
          handleToggleExpand(node);
          lastClickKey = null;
        } else {
          lastClickKey = node.key;
          lastClickTime = now;
        }
      }
    }

    if (!selectable() || node.data.selectable === false) return;
    const prev = selectedKeys();
    const isSel = selectedKeySet().has(node.key);
    const next = props.multiple
      ? isSel
        ? prev.filter((k) => k !== node.key)
        : [...prev, node.key]
      : isSel
        ? []
        : [node.key];
    setSelectedKeys(next);
    const map = treeMap();
    const selectedNodes = next.map((k) => map.get(k)?.data).filter(Boolean) as T[];
    props.onSelect?.(next, { selected: !isSel, node: node.data, selectedNodes });
  };

  const indentLevels = (level: number) => {
    const out: number[] = [];
    for (let i = 0; i < level; i += 1) out.push(i);
    return out;
  };

  const renderTreeRows = () => (
    <View style={{ flexDirection: "column" }}>
      <Each of={visibleNodes()} key={(n) => n.key}>
        {(node) => {
          const isExp = () => expandedKeySet().has(node().key);
          const isSel = () => selectedKeySet().has(node().key);
          const isChk = () => checkedKeySet().has(node().key);
          const isHalf = () => !isChk() && halfCheckedKeySet().has(node().key);
          const isLoad = () => loadingKeySet().has(node().key);
          const isDis = () => Boolean(props.disabled || node().disabled);
          const isCbDis = () => isDis() || Boolean(node().data.disableCheckbox);
          const showDirActive = () => Boolean(props._isDirectory && isSel());

          const nodeState = (): TreeNodeState => ({
            key: node().key,
            expanded: isExp(),
            selected: isSel(),
            checked: isChk(),
            halfChecked: isHalf(),
            isLeaf: node().isLeaf,
            disabled: isDis(),
            loading: isLoad(),
            data: node().data as DataNode,
          });

          const rawTitle = () => {
            if (props.titleRender) return props.titleRender(node().data);
            const t = node().data[titleField()];
            return typeof t === "function" ? (t as (d: T) => JSX.Element)(node().data) : (t as JSX.Element);
          };

          const titleTextStyle = (): TextStyle => ({
            fontSize: token().fontSize,
            lineHeight: 22,
            color: showDirActive()
              ? token().colorTextLightSolid
              : isDis()
                ? token().colorTextDisabled
                : token().colorText,
          });

          const switcherColor = () => (showDirActive() ? token().colorTextLightSolid : token().colorTextSecondary);

          return (
            <View
              role="treeitem"
              class={semantic().classes.item}
              accessibilityState={{ expanded: node().isLeaf ? undefined : isExp(), selected: isSel(), disabled: isDis() }}
              onContextMenu={() => props.onRightClick?.({ node: node().data })}
              hoverStyle={
                isDis() || showDirActive()
                  ? undefined
                  : { backgroundColor: token().controlItemBgHover }
              }
              style={mergeStyles(
                {
                  flexDirection: "row",
                  alignItems: "center",
                  minHeight: 24,
                  marginBottom: 4,
                  paddingRight: 8,
                  borderRadius: token().borderRadius,
                  backgroundColor: showDirActive()
                    ? isDis()
                      ? token().controlItemBgActiveDisabled
                      : token().colorPrimary
                    : isSel() && props.blockNode
                      ? isDis()
                        ? token().controlItemBgActiveDisabled
                        : token().controlItemBgActive
                      : "transparent",
                  width: props.blockNode || props._isDirectory ? "100%" : undefined,
                  transitionProperty: "background-color",
                  transitionDuration: 200,
                },
                semantic().styles.item,
              )}
            >
              {/* Indentation + optional showLine guide bars */}
              <Each of={indentLevels(node().level)} key={(i) => i}>
                {() => (
                  <View
                    style={{
                      width: 24,
                      alignSelf: "stretch",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <If when={Boolean(props.showLine)}>
                      <View style={{ width: 1, flex: 1, backgroundColor: token().colorBorder }} />
                    </If>
                  </View>
                )}
              </Each>

              {/* Switcher */}
              <View
                class={semantic().classes.itemSwitcher}
                onPress={node().isLeaf ? undefined : () => handleToggleExpand(node())}
                hoverStyle={node().isLeaf || showDirActive() ? undefined : { backgroundColor: token().colorBgTextHover }}
                style={mergeStyles(
                  {
                    width: 24,
                    height: 24,
                    borderRadius: token().borderRadius,
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    cursor: node().isLeaf ? undefined : "pointer",
                    transitionProperty: "all",
                    transitionDuration: 300,
                  },
                  semantic().styles.itemSwitcher,
                )}
              >
                <If
                  when={!isLoad()}
                  else={
                    props.switcherLoadingIcon ? (
                      renderNode(props.switcherLoadingIcon)
                    ) : (
                      <Loading size={12} color={showDirActive() ? token().colorTextLightSolid : token().colorPrimary} spin />
                    )
                  }
                >
                  <If
                    when={!node().isLeaf}
                    else={
                      <If when={Boolean(props.showLine)}>
                        <File size={12} color={token().colorTextTertiary} />
                      </If>
                    }
                  >
                    <If
                      when={props.switcherIcon !== undefined}
                      else={
                        props.showLine
                          ? isExp()
                            ? <MinusSquare size={13} color={switcherColor()} />
                            : <PlusSquare size={13} color={switcherColor()} />
                          : <CaretDown size={10} color={switcherColor()} rotate={!isExp() ? -90 : 0} />
                      }
                    >
                      {typeof props.switcherIcon === "function"
                        ? renderNode(props.switcherIcon(nodeState()))
                        : renderNode(props.switcherIcon)}
                    </If>
                  </If>
                </If>
              </View>

              {/* Checkbox */}
              <If when={Boolean(props.checkable) && node().data.checkable !== false}>
                <View
                  role="checkbox"
                  accessibilityState={{ checked: isHalf() ? "mixed" : isChk(), disabled: isDis() }}
                  onPress={() => handleToggleCheck(node())}
                  style={{
                    width: 16,
                    height: 16,
                    marginRight: 4,
                    borderRadius: token().borderRadiusSM,
                    borderWidth: 1,
                    borderColor: isCbDis()
                      ? token().colorBorderDisabled
                      : isChk()
                        ? token().colorPrimary
                        : token().colorBorder,
                    backgroundColor: isCbDis()
                      ? token().colorBgContainerDisabled
                      : isChk()
                        ? token().colorPrimary
                        : token().colorBgContainer,
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    cursor: isCbDis() ? "not-allowed" : "pointer",
                  }}
                >
                  <If when={isChk()}>
                    <Check size={11} color={isCbDis() ? token().colorTextDisabled : "#ffffff"} strokeWidth={2.5} />
                  </If>
                  <If when={isHalf()}>
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 1,
                        backgroundColor: isDis() ? token().colorTextDisabled : token().colorPrimary,
                      }}
                    />
                  </If>
                </View>
              </If>

              {/* Main pressable area: icon + title */}
              <View
                onPress={isDis() ? undefined : () => handleNodePress(node())}
                style={{
                  flex: props.blockNode || props._isDirectory ? 1 : undefined,
                  flexDirection: "row",
                  alignItems: "center",
                  minHeight: 24,
                  flexShrink: 1,
                  cursor: isDis() ? undefined : "pointer",
                }}
              >
                {/* Node icon */}
                <If when={Boolean(props.showIcon) || Boolean(node().data.icon)}>
                  <View
                    class={semantic().classes.itemIcon}
                    style={mergeStyles(
                      { marginRight: 6, alignItems: "center", justifyContent: "center", flexShrink: 0 },
                      semantic().styles.itemIcon,
                    )}
                  >
                    {node().data.icon
                      ? typeof node().data.icon === "function"
                        ? renderNode((node().data.icon as (s: TreeNodeState) => JSX.Element)(nodeState()))
                        : renderNode(node().data.icon as JSX.Element)
                      : props.icon
                        ? typeof props.icon === "function"
                          ? renderNode(props.icon(nodeState()))
                          : renderNode(props.icon)
                        : props._isDirectory ? (
                            node().isLeaf
                              ? <File size={15} color={showDirActive() ? token().colorTextLightSolid : token().colorTextSecondary} />
                              : isExp()
                                ? <FolderOpen size={15} color={showDirActive() ? token().colorTextLightSolid : token().colorTextSecondary} />
                                : <Folder size={15} color={showDirActive() ? token().colorTextLightSolid : token().colorTextSecondary} />
                          ) : null}
                  </View>
                </If>

                {/* Title */}
                <View
                  class={semantic().classes.itemTitle}
                  style={mergeStyles(
                    {
                      paddingHorizontal: 8,
                      paddingVertical: 0,
                      minHeight: 24,
                      justifyContent: "center",
                      borderRadius: token().borderRadius,
                      backgroundColor:
                        isSel() && !props.blockNode && !props._isDirectory ? token().controlItemBgActive : "transparent",
                      flexShrink: 1,
                      transitionProperty: "all",
                      transitionDuration: 200,
                    },
                    semantic().styles.itemTitle,
                  )}
                >
                  {renderNode(rawTitle(), titleTextStyle())}
                </View>
              </View>
            </View>
          );
        }}
      </Each>
    </View>
  );

  return (
    <View
      role="tree"
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles(
        {
          backgroundColor: token().colorBgContainer,
          maxHeight: props.height,
        },
        semantic().styles.root,
        props.rootStyle,
        props.style,
      )}
    >
      <If when={props.height !== undefined} else={renderTreeRows()}>
        <Scroll style={{ maxHeight: props.height }}>{renderTreeRows()}</Scroll>
      </If>
    </View>
  );
}

export function DirectoryTree<T extends TreeNodeBase = DataNode>(props: DirectoryTreeProps<T>): JSX.Element {
  return (
    <TreeComponent
      {...props}
      showIcon={props.showIcon !== false}
      blockNode={props.blockNode !== false}
      _isDirectory
      _expandAction={props.expandAction ?? "click"}
    />
  );
}

export const Tree = Object.assign(TreeComponent, {
  DirectoryTree,
  useTree,
});

export { getTreeNodeKey };
export default Tree;
