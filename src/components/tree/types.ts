import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { FlattenedTreeNode, TreeFieldNames, TreeKey, TreeNodeBase } from "../_utils/tree";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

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

export type ExpandAction = false | "click" | "doubleClick";

export interface DirectoryTreeProps<T extends TreeNodeBase = DataNode> extends TreeProps<T> {
  expandAction?: ExpandAction;
}
