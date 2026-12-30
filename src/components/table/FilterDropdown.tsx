import { computed, effect, Scroll, signal, Text, untracked, View } from "nsh";
import type { JSX, ViewRef } from "nsh";
import { Input as BaseInput } from "nsh/base";
import { PopupOverlay } from "../_internal";
import { renderNode } from "../_utils/render";
import { Down, Filter, Right } from "../_icons";
import { useToken } from "../../theme";
import type { Locale } from "../../locale";
import { TableCheckbox, TableRadio } from "./controls";
import type {
  ColumnFilterItem,
  ColumnType,
  FilterClearProps,
  FilterConfirmProps,
  FilterDropdownProps,
  FilterValue,
  Key,
  TableComponentToken,
} from "./types";
import { collectFilterKeys, collectFilterNodeLeafKeys, filterTreeItems } from "./utils";

export interface TableFilterTriggerProps<T> {
  col: ColumnType<T>;
  colKey: string;
  prefixCls: string;
  activeValue: FilterValue | null | undefined;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCommit: (nextKeys: Key[] | null, closeDropdown: boolean) => void;
  tableLocale: Locale["Table"];
  tableTokens: TableComponentToken;
}

export function TableFilterTrigger<T>(props: TableFilterTriggerProps<T>): JSX.Element {
  const { token } = useToken();
  const anchorRef = signal<ViewRef | null>(null);
  const draftKeys = signal<Key[]>([]);
  const searchText = signal("");
  const expandedNodes = signal<Key[]>([]);

  const isFiltered = () => {
    if (props.col.filtered !== undefined) return props.col.filtered;
    return Boolean(props.activeValue && props.activeValue.length > 0);
  };

  const syncDraftFromActive = () => {
    const cur = (props.activeValue ?? []) as Key[];
    draftKeys.set([...cur]);
    searchText.set("");
    // Expand top-level parent nodes by default for tree mode
    if (props.col.filterMode === "tree" && props.col.filters) {
      expandedNodes.set(
        props.col.filters
          .filter((it) => it.children && it.children.length > 0)
          .map((it) => it.value as Key),
      );
    }
  };

  const openDropdown = () => {
    syncDraftFromActive();
    props.onOpenChange(true);
    props.col.filterDropdownProps?.onOpenChange?.(true);
  };

  const closeDropdown = (viaOutsideOrEscape: boolean) => {
    if (viaOutsideOrEscape && props.col.filterOnClose !== false) {
      const vals = draftKeys();
      const prev = props.activeValue ?? [];
      const unchanged =
        vals.length === prev.length && vals.every((k, i) => String(k) === String(prev[i]));
      if (unchanged) {
        props.onOpenChange(false);
      } else {
        props.onCommit(vals.length > 0 ? vals : null, true);
      }
      props.col.filterDropdownProps?.onOpenChange?.(false);
      return;
    }
    props.onOpenChange(false);
    props.col.filterDropdownProps?.onOpenChange?.(false);
  };

  const handleConfirm = (param?: FilterConfirmProps) => {
    const vals = draftKeys();
    const shouldClose = param?.closeDropdown !== false;
    props.onCommit(vals.length > 0 ? vals : null, shouldClose);
    if (shouldClose) {
      props.col.filterDropdownProps?.onOpenChange?.(false);
    }
  };

  const handleClear = (param?: FilterClearProps) => {
    const resetTarget = props.col.filterResetToDefaultFilteredValue
      ? ((props.col.defaultFilteredValue ?? []) as Key[])
      : [];
    draftKeys.set([...resetTarget]);
    const shouldConfirm = param?.confirm === true;
    const shouldClose = param?.closeDropdown === true;
    if (shouldConfirm) {
      props.onCommit(resetTarget.length > 0 ? resetTarget : null, shouldClose);
    }
    if (shouldClose) {
      props.onOpenChange(false);
      props.col.filterDropdownProps?.onOpenChange?.(false);
    }
  };

  const multiple = () => props.col.filterMultiple !== false;
  const isTreeMode = () => props.col.filterMode === "tree";

  const filteredItems = computed(() =>
    filterTreeItems(props.col.filters ?? [], searchText(), props.col.filterSearch),
  );
  const draftKeySet = computed(() => new Set(draftKeys()));
  const expandedNodeSet = computed(() => new Set(expandedNodes()));

  const toggleTreeExpand = (key: Key) => {
    expandedNodes.update((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const renderTreeItem = (item: ColumnFilterItem, depth: number): JSX.Element => {
    const hasKids = Boolean(item.children && item.children.length > 0);
    const key = item.value as Key;
    const isExpanded = () => searchText().trim().length > 0 || expandedNodeSet().has(key);
    const leafKeys = () => collectFilterNodeLeafKeys(item);

    const checkState = (): "all" | "mixed" | "none" => {
      const curSet = draftKeySet();
      if (!hasKids) return curSet.has(key) ? "all" : "none";
      const ls = leafKeys();
      let hitCount = 0;
      for (const k of ls) {
        if (curSet.has(k)) hitCount += 1;
      }
      if (hitCount === 0) return "none";
      return hitCount === ls.length ? "all" : "mixed";
    };

    const toggleNode = () => {
      if (!multiple()) {
        draftKeys.set(draftKeySet().has(key) ? [] : [key]);
        return;
      }
      const ls = hasKids ? leafKeys() : [key];
      const st = checkState();
      if (st === "all") {
        const rm = new Set(ls);
        draftKeys.update((prev) => prev.filter((k) => !rm.has(k)));
      } else {
        draftKeys.update((prev) => {
          const next = new Set(prev);
          for (const k of ls) next.add(k);
          return Array.from(next);
        });
      }
    };

    let chevronPressHandled = false;
    return (
      <View>
        <View
          role="menuitem"
          onPress={() => {
            if (chevronPressHandled) {
              chevronPressHandled = false;
              return;
            }
            toggleNode();
          }}
          hoverStyle={{ backgroundColor: token().controlItemBgHover }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingLeft: 6 + depth * 18,
            paddingRight: 8,
            paddingVertical: 5,
            borderRadius: token().borderRadiusSM,
            cursor: "pointer",
          }}
        >
          <If
            when={hasKids}
            else={<View style={{ width: 14, flexShrink: 0 }} />}
          >
            <View
              role="button"
              onPress={() => {
                chevronPressHandled = true;
                queueMicrotask(() => {
                  chevronPressHandled = false;
                });
                toggleTreeExpand(key);
              }}
              style={{
                width: 14,
                height: 14,
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {isExpanded()
                ? <Down size={9} color={token().colorTextTertiary} />
                : <Right size={9} color={token().colorTextTertiary} />}
            </View>
          </If>

          <If
            when={multiple()}
            else={<TableRadio checked={checkState() === "all"} pointerEvents="none" />}
          >
            <TableCheckbox
              checked={checkState() === "all"}
              indeterminate={checkState() === "mixed"}
              pointerEvents="none"
            />
          </If>

          <View style={{ flexShrink: 1 }}>
            {renderNode(item.text, { fontSize: token().fontSize, color: token().colorText })}
          </View>
        </View>

        <If when={hasKids && isExpanded()}>
          <View>
            <Each of={item.children ?? []} key={(ch) => String(ch.value)}>
              {(ch) => renderTreeItem(ch(), depth + 1)}
            </Each>
          </View>
        </If>
      </View>
    );
  };

  const renderIcon = () => {
    const fi = props.col.filterIcon;
    if (typeof fi === "function") {
      return renderNode(fi(isFiltered()));
    }
    if (fi !== undefined) {
      return renderNode(fi);
    }
    return (
      <Filter size={12} color={isFiltered() ? token().colorPrimary : props.tableTokens.headerIconColor} />
    );
  };

  const dropdownControlledOpen = () => props.col.filterDropdownProps?.open;
  const visible = () => (dropdownControlledOpen() !== undefined ? Boolean(dropdownControlledOpen()) : props.isOpen);

  let prevVisible = visible();
  effect(() => {
    const v = visible();
    if (v && !prevVisible) {
      syncDraftFromActive();
    }
    prevVisible = v;
  });

  const reactiveKeys = new Proxy([] as Key[], {
    get(_target, prop) {
      const arr = draftKeys();
      const val = Reflect.get(arr, prop, arr);
      return typeof val === "function" ? val.bind(arr) : val;
    },
    has(_target, prop) {
      return prop in draftKeys();
    },
    ownKeys() {
      return Reflect.ownKeys(draftKeys());
    },
    getOwnPropertyDescriptor(_target, prop) {
      return Reflect.getOwnPropertyDescriptor(draftKeys(), prop);
    },
  });

  const renderCustomDropdown = () => {
    const fd = props.col.filterDropdown;
    const ctx: FilterDropdownProps = {
      prefixCls: props.prefixCls,
      selectedKeys: reactiveKeys,
      setSelectedKeys: (ks: Key[]) => draftKeys.set([...ks]),
      confirm: handleConfirm,
      clearFilters: handleClear,
      close: () => closeDropdown(false),
      filters: props.col.filters,
      get visible() {
        return visible();
      },
    };
    if (typeof fd === "function") {
      return untracked(() => renderNode(fd(ctx)));
    }
    return renderNode(fd);
  };

  const isResetEnabled = () => {
    if (props.col.filterResetToDefaultFilteredValue) return true;
    return draftKeys().length > 0;
  };

  const allTreeLeafKeys = computed(() => {
    const out: Key[] = [];
    const walk = (list: ColumnFilterItem[]) => {
      for (const it of list) {
        if (it.children && it.children.length > 0) walk(it.children);
        else out.push(it.value as Key);
      }
    };
    walk(filteredItems());
    return out;
  });

  const treeAllChecked = () => {
    const ks = allTreeLeafKeys();
    const curSet = draftKeySet();
    return ks.length > 0 && ks.every((k) => curSet.has(k));
  };

  const treeSomeChecked = () => {
    const ks = allTreeLeafKeys();
    const curSet = draftKeySet();
    return ks.some((k) => curSet.has(k)) && !treeAllChecked();
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 0 }}>
      <View
        ref={(el) => anchorRef.set(el)}
        role="button"
        focusable
        focusVisibleStyle={{
          outlineWidth: 2,
          outlineOffset: 1,
          outlineColor: token().colorPrimaryBorder,
          outlineStyle: "solid",
        }}
        accessibilityLabel={`${props.tableLocale.filterTitle} ${props.colKey}`}
        onPress={() => {
          if (visible()) {
            closeDropdown(false);
          } else {
            openDropdown();
          }
        }}
        hoverStyle={{ backgroundColor: props.tableTokens.headerFilterHoverBg }}
        style={{
          paddingHorizontal: 4,
          paddingVertical: 3,
          borderRadius: token().borderRadiusSM,
          cursor: "pointer",
        }}
      >
        {renderIcon()}
      </View>

      <PopupOverlay
        open={visible()}
        anchor={anchorRef()}
        placement={props.col.filterDropdownProps?.placement ?? "bottomRight"}
        onPressOutside={() => closeDropdown(true)}
        onCancel={() => closeDropdown(true)}
      >
        <View
          style={{
            minWidth: 120,
            borderRadius: token().borderRadiusLG,
            backgroundColor: props.tableTokens.filterDropdownBg,
            boxShadow: token().boxShadowSecondary,
            borderWidth: token().isDark ? 1 : 0,
            borderColor: token().colorBorderSecondary,
            overflow: "hidden",
          }}
        >
          <If
            when={props.col.filterDropdown !== undefined}
            else={
              <>
                <If when={Boolean(props.col.filterSearch)}>
                  <View style={{ padding: 8, borderBottomWidth: 1, borderColor: token().colorSplit }}>
                    <BaseInput
                      value={searchText()}
                      placeholder={props.tableLocale.filterSearchPlaceholder}
                      onChange={(e) => searchText.set(e.value)}
                      style={{
                        height: 28,
                        paddingHorizontal: 8,
                        fontSize: token().fontSizeSM,
                        borderRadius: token().borderRadiusSM,
                        borderWidth: 1,
                        borderColor: token().colorBorder,
                        color: token().colorText,
                        backgroundColor: token().colorBgContainer,
                      }}
                    />
                  </View>
                </If>

                <Scroll style={{ maxHeight: 264 }}>
                  <View style={{ padding: 4, backgroundColor: props.tableTokens.filterDropdownMenuBg }}>
                    <If
                      when={filteredItems().length > 0}
                      else={
                        <View style={{ paddingVertical: 14, paddingHorizontal: 10, alignItems: "center" }}>
                          <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
                            {props.tableLocale.filterEmptyText}
                          </Text>
                        </View>
                      }
                    >
                      <If when={isTreeMode() && multiple()}>
                        <View
                          role="menuitem"
                          onPress={() => {
                            const ks = allTreeLeafKeys();
                            if (treeAllChecked()) {
                              const rm = new Set(ks);
                              draftKeys.update((prev) => prev.filter((k) => !rm.has(k)));
                            } else {
                              draftKeys.update((prev) => Array.from(new Set([...prev, ...ks])));
                            }
                          }}
                          hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                            paddingHorizontal: 8,
                            paddingVertical: 5,
                            borderRadius: token().borderRadiusSM,
                            borderBottomWidth: 1,
                            borderColor: token().colorSplit,
                            marginBottom: 2,
                            cursor: "pointer",
                          }}
                        >
                          <TableCheckbox
                            checked={treeAllChecked()}
                            indeterminate={treeSomeChecked()}
                            pointerEvents="none"
                          />
                          <Text style={{ fontSize: token().fontSize, color: token().colorText }}>
                            {props.tableLocale.filterCheckAll}
                          </Text>
                        </View>
                      </If>

                      <If
                        when={isTreeMode()}
                        else={
                          <Each of={filteredItems()} key={(f) => String(f.value)}>
                            {(f) => {
                              const checked = () => draftKeySet().has(f().value as Key);
                              return (
                                <View
                                  role="menuitem"
                                  onPress={() => {
                                    const v = f().value as Key;
                                    if (multiple()) {
                                      draftKeys.update((prev) =>
                                        prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v],
                                      );
                                    } else {
                                      draftKeys.set(checked() ? [] : [v]);
                                    }
                                  }}
                                  hoverStyle={{ backgroundColor: token().controlItemBgHover }}
                                  style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    gap: 8,
                                    paddingHorizontal: 8,
                                    paddingVertical: 6,
                                    borderRadius: token().borderRadiusSM,
                                    cursor: "pointer",
                                  }}
                                >
                                  <If
                                    when={multiple()}
                                    else={<TableRadio checked={checked()} pointerEvents="none" />}
                                  >
                                    <TableCheckbox checked={checked()} pointerEvents="none" />
                                  </If>
                                  <View style={{ flexShrink: 1 }}>
                                    {renderNode(f().text, { fontSize: token().fontSize, color: token().colorText })}
                                  </View>
                                </View>
                              );
                            }}
                          </Each>
                        }
                      >
                        <Each of={filteredItems()} key={(f) => String(f.value)}>
                          {(f) => renderTreeItem(f(), 0)}
                        </Each>
                      </If>
                    </If>
                  </View>
                </Scroll>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingVertical: 7,
                    paddingHorizontal: 8,
                    borderTopWidth: 1,
                    borderColor: token().colorSplit,
                  }}
                >
                  <View
                    role="button"
                    focusable={isResetEnabled()}
                    focusVisibleStyle={
                      isResetEnabled()
                        ? { outlineWidth: 2, outlineOffset: 1, outlineColor: token().colorPrimaryBorder, outlineStyle: "solid" }
                        : undefined
                    }
                    hoverStyle={isResetEnabled() ? { opacity: 0.85 } : undefined}
                    disabled={!isResetEnabled()}
                    onPress={isResetEnabled() ? () => handleClear({ confirm: true, closeDropdown: true }) : undefined}
                    style={{ cursor: isResetEnabled() ? "pointer" : undefined, paddingHorizontal: 4, borderRadius: token().borderRadiusXS }}
                  >
                    <Text
                      style={{
                        fontSize: token().fontSizeSM,
                        color: isResetEnabled() ? token().colorPrimary : token().colorTextDisabled,
                      }}
                    >
                      {props.tableLocale.filterReset}
                    </Text>
                  </View>
                  <View
                    role="button"
                    focusable
                    focusVisibleStyle={{ outlineWidth: 2, outlineOffset: 1, outlineColor: token().colorPrimaryBorder, outlineStyle: "solid" }}
                    hoverStyle={{ backgroundColor: token().colorPrimaryHover }}
                    onPress={() => handleConfirm({ closeDropdown: true })}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 3,
                      borderRadius: token().borderRadiusSM,
                      backgroundColor: token().colorPrimary,
                      cursor: "pointer",
                    }}
                  >
                    <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextLightSolid }}>
                      {props.tableLocale.filterConfirm}
                    </Text>
                  </View>
                </View>
              </>
            }
          >
            {renderCustomDropdown}
          </If>
        </View>
      </PopupOverlay>
    </View>
  );
}

// Keep unused import check happy if tree helper is referenced later
export { collectFilterKeys };
