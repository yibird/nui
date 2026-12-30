import { isArray } from "./is";

export type TreeKey = string | number;

export interface TreeFieldNames {
  title?: string;
  key?: string;
  children?: string;
  value?: string;
  label?: string;
}

export interface TreeNodeBase {
  key?: TreeKey;
  title?: unknown;
  children?: TreeNodeBase[];
  disabled?: boolean;
  disableCheckbox?: boolean;
  selectable?: boolean;
  checkable?: boolean;
  isLeaf?: boolean;
  [k: string]: unknown;
}

export type CheckedStrategy = "SHOW_ALL" | "SHOW_PARENT" | "SHOW_CHILD";

export interface FlattenedTreeNode<T extends TreeNodeBase = TreeNodeBase> {
  key: TreeKey;
  data: T;
  level: number;
  parentKey: TreeKey | null;
  childrenKeys: TreeKey[];
  isLeaf: boolean;
  disabled: boolean;
  isLastSibling?: boolean;
  ancestorIsLast?: boolean[];
}

export function getTreeNodeKey(node: TreeNodeBase, fieldNames?: TreeFieldNames): TreeKey {
  const k = fieldNames?.key ?? "key";
  return (node[k] ?? node.value ?? node.title ?? "") as TreeKey;
}

export function getTreeNodeChildren<T extends TreeNodeBase>(node: T, fieldNames?: TreeFieldNames): T[] {
  const c = fieldNames?.children ?? "children";
  const kids = node[c];
  return isArray(kids) ? (kids as T[]) : [];
}

export function collectAllTreeKeys<T extends TreeNodeBase>(
  nodes: T[],
  fieldNames?: TreeFieldNames,
): TreeKey[] {
  const out: TreeKey[] = [];
  const walk = (list: T[]) => {
    for (const n of list) {
      out.push(getTreeNodeKey(n, fieldNames));
      const kids = getTreeNodeChildren(n, fieldNames);
      if (kids.length > 0) walk(kids);
    }
  };
  walk(nodes);
  return out;
}

export function buildTreeMap<T extends TreeNodeBase>(
  nodes: T[],
  fieldNames?: TreeFieldNames,
): Map<TreeKey, FlattenedTreeNode<T>> {
  const map = new Map<TreeKey, FlattenedTreeNode<T>>();
  const walk = (list: T[], level: number, parentKey: TreeKey | null, parentDisabled: boolean) => {
    for (const n of list) {
      const key = getTreeNodeKey(n, fieldNames);
      const kids = getTreeNodeChildren(n, fieldNames);
      const disabled = Boolean(n.disabled) || parentDisabled;
      map.set(key, {
        key,
        data: n,
        level,
        parentKey,
        childrenKeys: kids.map((k) => getTreeNodeKey(k, fieldNames)),
        isLeaf: n.isLeaf ?? kids.length === 0,
        disabled,
      });
      if (kids.length > 0) walk(kids, level + 1, key, disabled);
    }
  };
  walk(nodes, 0, null, false);
  return map;
}

export function flattenVisibleTree<T extends TreeNodeBase>(
  nodes: T[],
  expandedKeys: TreeKey[] | ReadonlySet<TreeKey>,
  fieldNames?: TreeFieldNames,
): FlattenedTreeNode<T>[] {
  const expanded = expandedKeys instanceof Set ? expandedKeys : new Set(expandedKeys);
  const out: FlattenedTreeNode<T>[] = [];
  const walk = (
    list: T[],
    level: number,
    parentKey: TreeKey | null,
    parentDisabled: boolean,
    ancestorIsLast: boolean[],
  ) => {
    for (let i = 0; i < list.length; i += 1) {
      const n = list[i]!;
      const isLast = i === list.length - 1;
      const key = getTreeNodeKey(n, fieldNames);
      const kids = getTreeNodeChildren(n, fieldNames);
      const disabled = Boolean(n.disabled) || parentDisabled;
      out.push({
        key,
        data: n,
        level,
        parentKey,
        childrenKeys: kids.map((k) => getTreeNodeKey(k, fieldNames)),
        isLeaf: n.isLeaf ?? kids.length === 0,
        disabled,
        isLastSibling: isLast,
        ancestorIsLast,
      });
      if (kids.length > 0 && expanded.has(key)) {
        walk(kids, level + 1, key, disabled, [...ancestorIsLast, isLast]);
      }
    }
  };
  walk(nodes, 0, null, false, []);
  return out;
}

export function computeCascadeCheck<T extends TreeNodeBase>(
  nodes: T[],
  currentChecked: TreeKey[],
  targetKey: TreeKey,
  checked: boolean,
  fieldNames?: TreeFieldNames,
  existingMap?: Map<TreeKey, FlattenedTreeNode<T>>,
): { checkedKeys: TreeKey[]; halfCheckedKeys: TreeKey[] } {
  const map = existingMap ?? buildTreeMap(nodes, fieldNames);
  const next = new Set<TreeKey>(currentChecked);

  const toggleSubtree = (k: TreeKey, val: boolean) => {
    const node = map.get(k);
    if (!node || node.data.disabled || node.data.disableCheckbox) return;
    if (val) next.add(k);
    else next.delete(k);
    for (const ck of node.childrenKeys) toggleSubtree(ck, val);
  };
  toggleSubtree(targetKey, checked);

  // Propagate upward
  const half = new Set<TreeKey>();
  let curParent = map.get(targetKey)?.parentKey ?? null;
  while (curParent !== null) {
    const p = map.get(curParent);
    if (!p) break;
    let enabledCount = 0;
    let allChecked = true;
    let someChecked = false;
    for (let i = 0; i < p.childrenKeys.length; i += 1) {
      const ck = p.childrenKeys[i]!;
      const c = map.get(ck);
      if (!c || c.data.disabled || c.data.disableCheckbox) continue;
      enabledCount += 1;
      const isCkChecked = next.has(ck);
      if (!isCkChecked) allChecked = false;
      if (isCkChecked || half.has(ck)) someChecked = true;
    }
    if (enabledCount > 0 && allChecked) {
      next.add(p.key);
      half.delete(p.key);
    } else if (someChecked) {
      next.delete(p.key);
      half.add(p.key);
    } else {
      next.delete(p.key);
      half.delete(p.key);
    }
    curParent = p.parentKey;
  }

  // Recompute halfChecked bottom-up across entire tree for accuracy
  const entries = Array.from(map.entries());
  for (let idx = entries.length - 1; idx >= 0; idx -= 1) {
    const [k, node] = entries[idx]!;
    if (node.childrenKeys.length > 0) {
      let enabledCount = 0;
      let all = true;
      let any = false;
      for (let i = 0; i < node.childrenKeys.length; i += 1) {
        const ck = node.childrenKeys[i]!;
        const isCkChecked = next.has(ck);
        if (isCkChecked || half.has(ck)) any = true;
        const c = map.get(ck);
        if (c && !c.data.disabled && !c.data.disableCheckbox) {
          enabledCount += 1;
          if (!isCkChecked) all = false;
        }
      }
      const allEnabledChecked = enabledCount > 0 && all;
      if (allEnabledChecked && !next.has(k) && !node.data.disabled && !node.data.disableCheckbox) {
        next.add(k);
        half.delete(k);
      } else if (!allEnabledChecked && any && !next.has(k)) {
        half.add(k);
      } else if (allEnabledChecked) {
        half.delete(k);
      } else if (!any) {
        half.delete(k);
      }
    }
  }

  return {
    checkedKeys: Array.from(next),
    halfCheckedKeys: Array.from(half),
  };
}

export function getDisplayCheckedKeys<T extends TreeNodeBase>(
  nodes: T[],
  checkedKeys: TreeKey[],
  strategy: CheckedStrategy = "SHOW_CHILD",
  fieldNames?: TreeFieldNames,
  existingMap?: Map<TreeKey, FlattenedTreeNode<T>>,
): TreeKey[] {
  const map = existingMap ?? buildTreeMap(nodes, fieldNames);
  const set = new Set(checkedKeys);
  if (strategy === "SHOW_ALL") return Array.from(set);
  if (strategy === "SHOW_CHILD") {
    return checkedKeys.filter((k) => {
      const node = map.get(k);
      return !node || node.childrenKeys.length === 0 || !node.childrenKeys.every((ck) => set.has(ck));
    });
  }
  // SHOW_PARENT
  return checkedKeys.filter((k) => {
    const node = map.get(k);
    return !node || node.parentKey === null || !set.has(node.parentKey);
  });
}
