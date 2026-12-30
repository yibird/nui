import { Animated, batch, cleanup, computed, createAnimatedValue, effect, Scroll, signal, View } from "nsh";
import type { JSX, TextStyle } from "nsh";
import { EASE_IN_OUT } from "../_constant/motion";
import { buildTreeMap, collectAllTreeKeys, computeCascadeCheck, flattenVisibleTree, getTreeNodeKey, type FlattenedTreeNode, type TreeFieldNames, type TreeKey, type TreeNodeBase } from "../_utils/tree";
import { useMergedState } from "../_hooks";
import { useWave } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { CaretDown, Check, File, Folder, FolderOpen, Loading, MinusSquare, PlusSquare, renderTintedNode } from "../_icons";
import { useToken } from "../../theme";
import type { DataNode, TreeNodeState, TreeProps, UseTreeConfig, UseTreeReturn, DirectoryTreeProps } from "./types";

export type { BasicDataNode, DataNode, TreeDataNode, TreeNodeState, TreeSemanticName, CheckedKeysValue, TreeProps, UseTreeConfig, UseTreeReturn, ExpandAction, DirectoryTreeProps } from "./types";

export type { TreeKey, TreeFieldNames };

function TreeCaret(props: { expanded: () => boolean; color: () => string; motion: () => boolean }): JSX.Element {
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
    <View
      style={{
        transform: [{ rotate: rot.interpolate({ inputRange: [-90, 0], outputRange: ["-90deg", "0deg"] }) }],
      }}
    >
      <CaretDown size={10} color={props.color()} />
    </View>
  );
}

function TreeCheckbox(props: {
  checked: () => boolean;
  half: () => boolean;
  disabled: () => boolean;
  cbDisabled: () => boolean;
  onPress: () => void;
}): JSX.Element {
  const { token } = useToken();
  const wave = useWave();
  return (
    <View
      role="checkbox"
      focusable={!props.cbDisabled()}
      focusVisibleStyle={{
        outlineWidth: 2,
        outlineOffset: 1,
        outlineColor: token().colorPrimaryBorder,
        outlineStyle: "solid",
      }}
      accessibilityState={{ checked: props.half() ? "mixed" : props.checked(), disabled: props.disabled() }}
      hoverStyle={props.cbDisabled() ? undefined : { borderColor: token().colorPrimary }}
      onKeyDown={props.cbDisabled() ? undefined : (e) => { if (e.key === " " || e.key === "Enter") props.onPress(); }}
      onPress={() => {
        if (props.cbDisabled()) return;
        wave.trigger(token().colorPrimary);
        props.onPress();
      }}
      style={{
        position: "relative",
        width: 16,
        height: 16,
        marginRight: 4,
        borderRadius: token().borderRadiusSM,
        borderWidth: 1,
        borderColor: props.cbDisabled()
          ? token().colorBorderDisabled
          : props.checked()
            ? token().colorPrimary
            : token().colorBorder,
        backgroundColor: props.cbDisabled()
          ? token().colorBgContainerDisabled
          : props.checked()
            ? token().colorPrimary
            : token().colorBgContainer,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        cursor: props.cbDisabled() ? "not-allowed" : "pointer",
        transitionProperty: "background-color, border-color",
        transitionDuration: token().motion === false ? 0 : 200,
      }}
    >
      <If when={props.checked()}>
        <Check size={11} color={props.cbDisabled() ? token().colorTextDisabled : "#ffffff"} strokeWidth={2.5} />
      </If>
      <If when={props.half()}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 1,
            backgroundColor: props.disabled() ? token().colorTextDisabled : token().colorPrimary,
          }}
        />
      </If>
      {wave.view({ borderRadius: token().borderRadiusSM, borderWidth: 1 })}
    </View>
  );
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

  const conductCheckedKeys = (
    map: Map<TreeKey, FlattenedTreeNode<T>>,
    seed: TreeKey[],
  ): { checked: TreeKey[]; halfChecked: TreeKey[] } => {
    if (seed.length === 0) return { checked: [], halfChecked: [] };
    const set = new Set<TreeKey>(seed);
    const addDesc = (k: TreeKey) => {
      const n = map.get(k);
      if (!n) return;
      for (const ck of n.childrenKeys) {
        const c = map.get(ck);
        if (c && !c.data.disabled && !c.data.disableCheckbox) {
          set.add(ck);
        }
        addDesc(ck);
      }
    };
    for (const k of seed) addDesc(k);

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
      if (all) {
        if (!node.data.disabled && !node.data.disableCheckbox) {
          set.add(k);
          half.delete(k);
        }
      } else if (any && !set.has(k)) {
        half.add(k);
      }
    }
    return { checked: Array.from(set), halfChecked: Array.from(half) };
  };

  const initialConducted = () => {
    const seed = props.defaultCheckedKeys ?? [];
    if (props.checkStrictly || seed.length === 0) {
      return { checked: seed, halfChecked: [] as TreeKey[] };
    }
    return conductCheckedKeys(treeMap(), seed);
  };

  const initRes = initialConducted();
  const innerChecked = signal<TreeKey[]>(initRes.checked);
  const innerHalfChecked = signal<TreeKey[]>(initRes.halfChecked);
  const loadingKeys = signal<TreeKey[]>([]);
  const innerLoadedKeys = signal<TreeKey[]>([]);
  let lastClickKey: TreeKey | null = null;
  let lastClickTime = 0;
  let disposed = false;
  cleanup(() => {
    disposed = true;
  });

  const controlledConducted = computed(() => {
    const ck = props.checkedKeys;
    if (ck === undefined) return null;
    if (!Array.isArray(ck)) {
      return { checked: ck.checked, halfChecked: ck.halfChecked };
    }
    if (props.checkStrictly) {
      return { checked: ck, halfChecked: [] as TreeKey[] };
    }
    return conductCheckedKeys(treeMap(), ck);
  });

  const checkedList = computed<TreeKey[]>(() => {
    const ctrl = controlledConducted();
    return ctrl ? ctrl.checked : innerChecked();
  });

  const halfCheckedList = computed<TreeKey[]>(() => {
    const ctrl = controlledConducted();
    return ctrl ? ctrl.halfChecked : innerHalfChecked();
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
      const nextHalf = halfCheckedList().filter((k) => k !== node.key);
      if (props.checkedKeys === undefined) {
        batch(() => {
          innerChecked.set(nextKeys);
          innerHalfChecked.set(nextHalf);
        });
      }
      const checkedNodes = nextKeys.map((k) => map.get(k)?.data).filter(Boolean) as T[];
      props.onCheck?.(
        { checked: nextKeys, halfChecked: nextHalf },
        { checked: nextVal, node: node.data, checkedNodes, halfCheckedKeys: nextHalf },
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
    let isDirDoubleClick = false;
    if (props._isDirectory && !node.isLeaf) {
      const action = props._expandAction ?? "click";
      const now = Date.now();
      if (action === "click") {
        handleToggleExpand(node);
      } else if (action === "doubleClick") {
        if (lastClickKey === node.key && now - lastClickTime < 350) {
          isDirDoubleClick = true;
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
        ? isDirDoubleClick
          ? prev
          : prev.filter((k) => k !== node.key)
        : [...prev, node.key]
      : isSel && !isDirDoubleClick
        ? []
        : [node.key];
    setSelectedKeys(next);
    const map = treeMap();
    const selectedNodes = next.map((k) => map.get(k)?.data).filter(Boolean) as T[];
    props.onSelect?.(next, { selected: isDirDoubleClick ? true : !isSel, node: node.data, selectedNodes });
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
              focusable={!isDis()}
              focusVisibleStyle={{
                outlineWidth: 2,
                outlineOffset: 1,
                outlineColor: token().colorPrimaryBorder,
                outlineStyle: "solid",
              }}
              onKeyDown={
                isDis()
                  ? undefined
                  : (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        handleNodePress(node());
                      } else if (e.key === "ArrowRight" && !node().isLeaf && !isExp()) {
                        handleToggleExpand(node());
                      } else if (e.key === "ArrowLeft" && !node().isLeaf && isExp()) {
                        handleToggleExpand(node());
                      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        const list = visibleNodes();
                        const idx = list.findIndex((n) => n.key === node().key);
                        const step = e.key === "ArrowDown" ? 1 : -1;
                        let nextIdx = idx + step;
                        while (nextIdx >= 0 && nextIdx < list.length && list[nextIdx]!.disabled) {
                          nextIdx += step;
                        }
                        if (nextIdx >= 0 && nextIdx < list.length) {
                          const target = list[nextIdx]!;
                          if (selectable() && target.data.selectable !== false && !target.disabled) {
                            setSelectedKeys([target.key]);
                            props.onSelect?.([target.key], {
                              selected: true,
                              node: target.data,
                              selectedNodes: [target.data],
                            });
                          }
                        }
                      }
                    }
              }
              class={semantic().classes.item}
              accessibilityState={{ expanded: node().isLeaf ? undefined : isExp(), selected: isSel(), disabled: isDis() }}
              onContextMenu={() => props.onRightClick?.({ node: node().data })}
              hoverStyle={
                isDis() || showDirActive() || (!props.blockNode && !props._isDirectory)
                  ? undefined
                  : { backgroundColor: token().controlItemBgHover }
              }
              style={mergeStyles(
                {
                  flexDirection: "row",
                  alignItems: "center",
                  minHeight: 28,
                  paddingBottom: 4,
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
                  transitionDuration: token().motion === false ? 0 : 200,
                },
                semantic().styles.item,
              )}
            >
              {/* Indentation + optional showLine guide bars */}
              <Each of={indentLevels(node().level)} key={(i) => i}>
                {(i) => {
                  const isOwnBranch = () => i() === node().level - 1;
                  const showAncestorLine = () => !node().ancestorIsLast?.[i() + 1];
                  return (
                    <View
                      style={{
                        position: "relative",
                        width: 24,
                        alignSelf: "stretch",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <If when={Boolean(props.showLine)}>
                        {() =>
                          isOwnBranch() ? (
                            <>
                              <View
                                style={{
                                  position: "absolute",
                                  top: 0,
                                  bottom: node().isLastSibling ? "50%" : 0,
                                  left: "50%",
                                  width: 1,
                                  backgroundColor: token().colorBorder,
                                }}
                              />
                              <View
                                style={{
                                  position: "absolute",
                                  top: "50%",
                                  left: "50%",
                                  right: 0,
                                  height: 1,
                                  backgroundColor: token().colorBorder,
                                }}
                              />
                            </>
                          ) : showAncestorLine() ? (
                            <View style={{ width: 1, flex: 1, backgroundColor: token().colorBorder }} />
                          ) : null
                        }
                      </If>
                    </View>
                  );
                }}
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
                    transitionProperty: "background-color, color",
                    transitionDuration: token().motion === false ? 0 : 300,
                  },
                  semantic().styles.itemSwitcher,
                )}
              >
                <If
                  when={!isLoad()}
                  else={
                    props.switcherLoadingIcon ? (
                      renderTintedNode(props.switcherLoadingIcon, () => (showDirActive() ? token().colorTextLightSolid : token().colorPrimary))
                    ) : (
                      <Loading size={12} color={showDirActive() ? token().colorTextLightSolid : token().colorPrimary} spin />
                    )
                  }
                >
                  <If
                    when={!node().isLeaf}
                    else={
                      <If when={Boolean(props.showLine) && !(typeof props.showLine === "object" && props.showLine.showLeafIcon === false)}>
                        {typeof props.showLine === "object" && props.showLine.showLeafIcon !== undefined && props.showLine.showLeafIcon !== true
                          ? renderTintedNode(props.showLine.showLeafIcon, () => (showDirActive() ? token().colorTextLightSolid : token().colorTextTertiary))
                          : <File size={12} color={showDirActive() ? token().colorTextLightSolid : token().colorTextTertiary} />}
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
                          : <TreeCaret expanded={isExp} color={switcherColor} motion={() => token().motion !== false} />
                      }
                    >
                      {typeof props.switcherIcon === "function"
                        ? renderTintedNode(props.switcherIcon(nodeState()), switcherColor)
                        : renderTintedNode(props.switcherIcon, switcherColor)}
                    </If>
                  </If>
                </If>
              </View>

              {/* Checkbox */}
              <If when={Boolean(props.checkable) && node().data.checkable !== false}>
                <TreeCheckbox
                  checked={isChk}
                  half={isHalf}
                  disabled={isDis}
                  cbDisabled={isCbDis}
                  onPress={() => handleToggleCheck(node())}
                />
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
                <If when={Boolean(props.showIcon)}>
                  <View
                    class={semantic().classes.itemIcon}
                    style={mergeStyles(
                      { marginRight: 6, alignItems: "center", justifyContent: "center", flexShrink: 0 },
                      semantic().styles.itemIcon,
                    )}
                  >
                    {node().data.icon
                      ? typeof node().data.icon === "function"
                        ? renderTintedNode((node().data.icon as (s: TreeNodeState) => JSX.Element)(nodeState()), switcherColor)
                        : renderTintedNode(node().data.icon as JSX.Element, switcherColor)
                      : props.icon
                        ? typeof props.icon === "function"
                          ? renderTintedNode(props.icon(nodeState()), switcherColor)
                          : renderTintedNode(props.icon, switcherColor)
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
                  hoverStyle={
                    isDis() || isSel() || props.blockNode || props._isDirectory
                      ? undefined
                      : { backgroundColor: token().controlItemBgHover }
                  }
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
                      transitionProperty: "background-color, color",
                      transitionDuration: token().motion === false ? 0 : 200,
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
