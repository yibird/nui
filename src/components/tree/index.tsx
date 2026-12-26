import { Scroll, signal, View } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewStyle } from "nsh";
import {
  buildTreeMap,
  collectAllTreeKeys,
  computeCascadeCheck,
  flattenVisibleTree,
  getTreeNodeKey,
  type FlattenedTreeNode,
  type TreeFieldNames,
  type TreeKey,
  type TreeNodeBase,
} from "../_utils/tree";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { Icon } from "../icon";
import { useToken } from "../../theme";

export type { TreeKey, TreeFieldNames };

export interface BasicDataNode extends TreeNodeBase {}

export interface DataNode extends TreeNodeBase {
  key: TreeKey;
  title?: JSX.Element | ((data: DataNode) => JSX.Element);
  icon?: JSX.Element | ((props: TreeNodeState) => JSX.Element);
  children?: DataNode[];
  disabled?: boolean;
  disableCheckbox?: boolean;
  selectable?: boolean;
  checkable?: boolean;
  isLeaf?: boolean;
}

export type TreeDataNode = DataNode;

export interface TreeNodeState {
  key: TreeKey;
  expanded: boolean;
  selected: boolean;
  checked: boolean;
  halfChecked: boolean;
  isLeaf: boolean;
  disabled: boolean;
  loading: boolean;
  data: DataNode;
}

export type TreeSemanticName = "root" | "item" | "itemIcon" | "itemTitle" | "itemSwitcher";

export type CheckedKeysValue = TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] };

export interface TreeProps<T extends TreeNodeBase = DataNode> {
  treeData?: T[];
  fieldNames?: TreeFieldNames;
  checkable?: boolean;
  checkStrictly?: boolean;
  checkedKeys?: CheckedKeysValue;
  defaultCheckedKeys?: TreeKey[];
  selectedKeys?: TreeKey[];
  defaultSelectedKeys?: TreeKey[];
  expandedKeys?: TreeKey[];
  defaultExpandedKeys?: TreeKey[];
  autoExpandParent?: boolean;
  defaultExpandAll?: boolean;
  defaultExpandParent?: boolean;
  multiple?: boolean;
  selectable?: boolean;
  showLine?: boolean | { showLeafIcon?: boolean | JSX.Element };
  showIcon?: boolean;
  icon?: JSX.Element | ((props: TreeNodeState) => JSX.Element);
  blockNode?: boolean;
  disabled?: boolean;
  height?: number;
  switcherIcon?: JSX.Element | ((props: TreeNodeState) => JSX.Element);
  switcherLoadingIcon?: JSX.Element;
  titleRender?: (nodeData: T) => JSX.Element;
  loadData?: (node: T & { key: TreeKey }) => Promise<void>;
  loadedKeys?: TreeKey[];
  onCheck?: (
    checked: TreeKey[] | { checked: TreeKey[]; halfChecked: TreeKey[] },
    info: { checked: boolean; node: T; checkedNodes: T[]; halfCheckedKeys: TreeKey[] },
  ) => void;
  onSelect?: (
    selectedKeys: TreeKey[],
    info: { selected: boolean; node: T; selectedNodes: T[] },
  ) => void;
  onExpand?: (
    expandedKeys: TreeKey[],
    info: { expanded: boolean; node: T },
  ) => void;
  onLoad?: (loadedKeys: TreeKey[], info: { node: T }) => void;
  onRightClick?: (info: { node: T }) => void;
  class?: string;
  rootClass?: string;
  style?: StyleProp<ViewStyle>;
  rootStyle?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TreeProps<T>, TreeSemanticName>;
  styles?: SemanticStylesType<TreeProps<T>, TreeSemanticName>;
}

export interface UseTreeConfig<T extends TreeNodeBase = DataNode> {
  treeData?: T[];
  fieldNames?: TreeFieldNames;
  defaultExpandedKeys?: TreeKey[];
  defaultCheckedKeys?: TreeKey[];
  defaultSelectedKeys?: TreeKey[];
  defaultExpandAll?: boolean;
  checkStrictly?: boolean;
  multiple?: boolean;
}

export interface UseTreeReturn<T extends TreeNodeBase = DataNode> {
  expandedKeys: () => TreeKey[];
  checkedKeys: () => TreeKey[];
  halfCheckedKeys: () => TreeKey[];
  selectedKeys: () => TreeKey[];
  setExpandedKeys: (keys: TreeKey[]) => void;
  setCheckedKeys: (keys: TreeKey[]) => void;
  setSelectedKeys: (keys: TreeKey[]) => void;
  toggleExpand: (key: TreeKey) => void;
  toggleCheck: (key: TreeKey, checked?: boolean) => void;
  toggleSelect: (key: TreeKey) => void;
  expandAll: () => void;
  collapseAll: () => void;
  visibleNodes: () => FlattenedTreeNode<T>[];
}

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
  const treeMap = () => buildTreeMap(data(), props.fieldNames);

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
    value: () => props.expandedKeys,
    defaultValue: () => props.defaultExpandedKeys,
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
    for (const k of set) {
      let p = map.get(k)?.parentKey ?? null;
      while (p !== null) {
        if (!set.has(p)) {
          if (half.has(p)) break;
          half.add(p);
        }
        p = map.get(p)?.parentKey ?? null;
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

  const checkedList = (): TreeKey[] => {
    const ck = props.checkedKeys;
    if (ck !== undefined) {
      return Array.isArray(ck) ? ck : ck.checked;
    }
    return innerChecked();
  };

  const halfCheckedList = (): TreeKey[] => {
    const ck = props.checkedKeys;
    if (ck !== undefined) {
      if (!Array.isArray(ck)) return ck.halfChecked;
      if (props.checkStrictly) return [];
      return computeHalfChecked(treeMap(), ck);
    }
    return innerHalfChecked();
  };

  const loadedList = () => props.loadedKeys ?? innerLoadedKeys();
  const semantic = () => resolveSemantic(props, props.classes, props.styles);
  const selectable = () => props.selectable !== false;
  const visibleNodes = () => flattenVisibleTree(data(), expandedKeys(), props.fieldNames);
  const titleField = () => props.fieldNames?.title ?? "title";

  const handleToggleExpand = (node: FlattenedTreeNode<T>) => {
    const isExp = expandedKeys().includes(node.key);
    const nextExpanded = isExp
      ? expandedKeys().filter((k) => k !== node.key)
      : [...expandedKeys(), node.key];

    if (!isExp && props.loadData && !node.isLeaf && node.childrenKeys.length === 0 && !loadedList().includes(node.key)) {
      if (!loadingKeys().includes(node.key)) {
        loadingKeys.update((prev) => [...prev, node.key]);
        props
          .loadData(node.data as T & { key: TreeKey })
          .then(() => {
            const nextLoaded = loadedList().includes(node.key) ? loadedList() : [...loadedList(), node.key];
            if (props.loadedKeys === undefined) innerLoadedKeys.set(nextLoaded);
            props.onLoad?.(nextLoaded, { node: node.data });
          })
          .finally(() => {
            loadingKeys.update((prev) => prev.filter((k) => k !== node.key));
          });
      }
    }

    setExpandedKeys(nextExpanded);
    props.onExpand?.(nextExpanded, { expanded: !isExp, node: node.data });
  };

  const handleToggleCheck = (node: FlattenedTreeNode<T>) => {
    if (props.disabled || node.disabled || node.data.disableCheckbox || node.data.checkable === false) return;
    const isChecked = checkedList().includes(node.key);
    const nextVal = !isChecked;
    const map = treeMap();

    if (props.checkStrictly) {
      const nextKeys = nextVal
        ? checkedList().includes(node.key)
          ? checkedList()
          : [...checkedList(), node.key]
        : checkedList().filter((k) => k !== node.key);
      if (props.checkedKeys === undefined) {
        innerChecked.set(nextKeys);
        innerHalfChecked.set([]);
      }
      const checkedNodes = nextKeys.map((k) => map.get(k)?.data).filter(Boolean) as T[];
      props.onCheck?.(
        { checked: nextKeys, halfChecked: [] },
        { checked: nextVal, node: node.data, checkedNodes, halfCheckedKeys: [] },
      );
    } else {
      const res = computeCascadeCheck(data(), checkedList(), node.key, nextVal, props.fieldNames);
      if (props.checkedKeys === undefined) {
        innerChecked.set(res.checkedKeys);
        innerHalfChecked.set(res.halfCheckedKeys);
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
    const isSel = prev.includes(node.key);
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
          const isExp = () => expandedKeys().includes(node().key);
          const isSel = () => selectedKeys().includes(node().key);
          const isChk = () => checkedList().includes(node().key);
          const isHalf = () => !isChk() && halfCheckedList().includes(node().key);
          const isLoad = () => loadingKeys().includes(node().key);
          const isDis = () => Boolean(props.disabled || node().disabled);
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
                  minHeight: 28,
                  paddingRight: 8,
                  borderRadius: token().borderRadiusSM,
                  backgroundColor: showDirActive()
                    ? token().colorPrimary
                    : isSel() && props.blockNode
                      ? token().controlItemBgActive
                      : "transparent",
                  width: props.blockNode || props._isDirectory ? "100%" : undefined,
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
                style={mergeStyles(
                  {
                    width: 24,
                    height: 24,
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    cursor: node().isLeaf ? undefined : "pointer",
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
                      <Icon name="loading" size={12} color={switcherColor()} spin />
                    )
                  }
                >
                  <If
                    when={!node().isLeaf}
                    else={
                      <If when={Boolean(props.showLine)}>
                        <Icon name="file" size={12} color={token().colorTextTertiary} />
                      </If>
                    }
                  >
                    <If
                      when={props.switcherIcon !== undefined}
                      else={
                        <Icon
                          name={props.showLine ? (isExp() ? "minus-square" : "plus-square") : "caret-down"}
                          size={props.showLine ? 13 : 10}
                          color={switcherColor()}
                          rotate={!props.showLine && !isExp() ? -90 : 0}
                        />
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
                    marginRight: 8,
                    borderRadius: token().borderRadiusSM - 2,
                    borderWidth: 1,
                    borderColor: isDis()
                      ? token().colorBorderDisabled
                      : isChk()
                        ? token().colorPrimary
                        : token().colorBorder,
                    backgroundColor: isDis()
                      ? token().colorBgContainerDisabled
                      : isChk()
                        ? token().colorPrimary
                        : token().colorBgContainer,
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    cursor: isDis() || node().data.disableCheckbox ? undefined : "pointer",
                  }}
                >
                  <If when={isChk()}>
                    <Icon name="check" size={11} color={isDis() ? token().colorTextDisabled : "#ffffff"} strokeWidth={2.5} />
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
                            <Icon
                              name={node().isLeaf ? "file" : isExp() ? "folder-open" : "folder"}
                              size={15}
                              color={showDirActive() ? token().colorTextLightSolid : token().colorTextSecondary}
                            />
                          ) : null}
                  </View>
                </If>

                {/* Title */}
                <View
                  class={semantic().classes.itemTitle}
                  style={mergeStyles(
                    {
                      paddingHorizontal: 4,
                      paddingVertical: 1,
                      borderRadius: token().borderRadiusSM,
                      backgroundColor:
                        isSel() && !props.blockNode && !props._isDirectory ? token().controlItemBgActive : "transparent",
                      flexShrink: 1,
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

export type ExpandAction = false | "click" | "doubleClick";

export interface DirectoryTreeProps<T extends TreeNodeBase = DataNode> extends TreeProps<T> {
  expandAction?: ExpandAction;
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
