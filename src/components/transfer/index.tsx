import { Button, Input as BaseInput } from "nsh/base";
import { Scroll, Text, View, computed, effect, signal } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { MiniCheckbox, motionDuration, useWave } from "../_internal";
import { renderNode } from "../_utils/render";
import { resolveSemantic } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig, useLocale } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { CloseCircleFilled, Delete, Left, renderTintedNode, Right, Search } from "../_icons";
import type { TransferKey, TransferDirection, TransferItem, TransferRenderResultObject, TransferRenderResult, TransferProps } from "./types";

export type { TransferKey, TransferDirection, TransferItem, TransferRenderResultObject, TransferRenderResult, TransferSearchOption, TransferPaginationType, TransferSemanticName, TransferProps } from "./types";

function isRenderObj(res: TransferRenderResult): res is TransferRenderResultObject {
  return typeof res === "object" && res !== null && !Array.isArray(res) && "label" in res && "value" in res;
}

export function Transfer<RecordType extends TransferItem = TransferItem>(
  props: TransferProps<RecordType>,
): JSX.Element {
  const { token } = useToken();
  const config = useConfig();
  const locale = useLocale();
  const formCtx = useFormItemInputContext();

  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));
  const mergedDisabled = () => Boolean(props.disabled ?? config.componentDisabled());
  const mergedStatus = (): ValidateStatus => (props.status ? props.status : formCtx.status());
  const showSelectAll = () => props.showSelectAll ?? true;
  const pageSize = () => (typeof props.pagination === "object" ? (props.pagination.pageSize ?? 10) : props.pagination ? 10 : 0);

  const getKey = (item: RecordType, fallbackIdx = 0): TransferKey => {
    if (props.rowKey) return props.rowKey(item);
    return item.key ?? item.title ?? fallbackIdx;
  };

  const renderItemContent = (item: RecordType): { node: JSX.Element; text: string } => {
    if (props.render) {
      const r = props.render(item);
      if (isRenderObj(r)) return { node: r.label, text: r.value };
      return { node: r, text: typeof r === "string" || typeof r === "number" ? String(r) : String(item.title ?? "") };
    }
    const label = item.title ?? item.description ?? String(item.key ?? "");
    return { node: label, text: label };
  };

  const isFormBound = () => formCtx.isFormItemInput() && Boolean(formCtx.name?.());
  const [targetKeys, setTargetKeys] = useMergedState<TransferKey[]>([], {
    value: () => {
      if (props.targetKeys !== undefined) return props.targetKeys;
      if (isFormBound()) {
        const fv = formCtx.value?.();
        return Array.isArray(fv) ? (fv as TransferKey[]) : [];
      }
      return undefined;
    },
    defaultValue: () => props.defaultTargetKeys,
  });

  const [selectedKeys, setSelectedKeys] = useMergedState<TransferKey[]>([], {
    value: () => props.selectedKeys,
    defaultValue: () => props.defaultSelectedKeys,
  });

  const leftSearch = signal(typeof props.showSearch === "object" ? (props.showSearch.defaultValue ?? "") : "");
  const rightSearch = signal(typeof props.showSearch === "object" ? (props.showSearch.defaultValue ?? "") : "");
  const leftSearchFocused = signal(false);
  const rightSearchFocused = signal(false);
  const leftPage = signal(1);
  const rightPage = signal(1);
  const rightMoveWave = useWave();
  const leftMoveWave = useWave();

  effect(() => {
    const ps = pageSize();
    if (ps <= 0) return;
    const maxL = Math.max(1, Math.ceil(leftFiltered().length / ps));
    const maxR = Math.max(1, Math.ceil(rightFiltered().length / ps));
    if (leftPage() > maxL) leftPage.set(maxL);
    if (rightPage() > maxR) rightPage.set(maxR);
  });

  const splitLists = computed(() => {
    const all = props.dataSource ?? [];
    const targetSet = new Set(targetKeys());
    const source: RecordType[] = [];
    const target: RecordType[] = [];
    all.forEach((item, idx) => {
      if (targetSet.has(getKey(item, idx))) target.push(item);
      else source.push(item);
    });
    return { source, target };
  });

  const filterList = (list: RecordType[], query: string, dir: TransferDirection): RecordType[] => {
    const q = query.trim();
    if (!q) return list;
    const ql = q.toLowerCase();
    return list.filter((item) => {
      if (props.filterOption) return props.filterOption(q, item, dir);
      const { text } = renderItemContent(item);
      return (
        text.toLowerCase().includes(ql) ||
        (item.title ?? "").toLowerCase().includes(ql) ||
        (item.description ?? "").toLowerCase().includes(ql)
      );
    });
  };

  const leftFiltered = computed(() => filterList(splitLists().source, leftSearch(), "left"));
  const rightFiltered = computed(() => filterList(splitLists().target, rightSearch(), "right"));

  const sourceSelectedKeys = computed(() => {
    const set = new Set(splitLists().source.map((it, i) => getKey(it, i)));
    return selectedKeys().filter((k) => set.has(k));
  });

  const targetSelectedKeys = computed(() => {
    const set = new Set(splitLists().target.map((it, i) => getKey(it, i)));
    return selectedKeys().filter((k) => set.has(k));
  });

  const sourceSelectedSet = computed(() => new Set(sourceSelectedKeys()));
  const targetSelectedSet = computed(() => new Set(targetSelectedKeys()));

  const updateSelection = (nextSource: TransferKey[], nextTarget: TransferKey[]) => {
    setSelectedKeys([...nextSource, ...nextTarget]);
    props.onSelectChange?.(nextSource, nextTarget);
  };

  const toggleItem = (key: TransferKey, dir: TransferDirection) => {
    const cur = dir === "left" ? new Set(sourceSelectedKeys()) : new Set(targetSelectedKeys());
    if (cur.has(key)) cur.delete(key);
    else cur.add(key);
    const next = Array.from(cur);
    if (dir === "left") updateSelection(next, targetSelectedKeys());
    else updateSelection(sourceSelectedKeys(), next);
  };

  const toggleSelectAll = (items: RecordType[], dir: TransferDirection) => {
    const selectableKeys = items
      .map((it, i) => ({ it, i }))
      .filter(({ it }) => !it.disabled)
      .map(({ it, i }) => getKey(it, i));
    const cur = new Set(dir === "left" ? sourceSelectedKeys() : targetSelectedKeys());
    const allSelected = selectableKeys.length > 0 && selectableKeys.every((k) => cur.has(k));
    if (allSelected) {
      for (const k of selectableKeys) cur.delete(k);
    } else {
      for (const k of selectableKeys) cur.add(k);
    }
    const next = Array.from(cur);
    if (dir === "left") updateSelection(next, targetSelectedKeys());
    else updateSelection(sourceSelectedKeys(), next);
  };

  const moveKeys = (dir: TransferDirection, explicitKeys?: TransferKey[]) => {
    if (mergedDisabled()) return;
    const keysToMove =
      explicitKeys ??
      (() => {
        const list = dir === "right" ? splitLists().source : splitLists().target;
        const byKey = new Map<TransferKey, RecordType>();
        for (let i = 0; i < list.length; i += 1) {
          const it = list[i]!;
          byKey.set(getKey(it, i), it);
        }
        return (dir === "right" ? sourceSelectedKeys() : targetSelectedKeys()).filter((k) => {
          const found = byKey.get(k);
          return found && !found.disabled;
        });
      })();
    if (keysToMove.length === 0) return;

    const moveSet = new Set(keysToMove);
    const curTargets = targetKeys();
    const targetSet = new Set(curTargets);
    const prevSourceSel = sourceSelectedKeys();
    const prevTargetSel = targetSelectedKeys();
    const nextTargets =
      dir === "right"
        ? [...curTargets, ...keysToMove.filter((k) => !targetSet.has(k))]
        : curTargets.filter((k) => !moveSet.has(k));

    setTargetKeys(nextTargets);
    props.onChange?.(nextTargets, dir, keysToMove);
    formCtx.onFieldChange?.(nextTargets);

    if (dir === "right") {
      updateSelection(prevSourceSel.filter((k) => !moveSet.has(k)), prevTargetSel);
    } else {
      updateSelection(prevSourceSel, prevTargetSel.filter((k) => !moveSet.has(k)));
    }
  };

  const borderColor = () => {
    const st = mergedStatus();
    if (st === "error") return token().colorError;
    if (st === "warning") return token().colorWarning;
    return token().colorBorder;
  };

  const paneStyle = (dir: TransferDirection): StyleProp<ViewStyle> => {
    const custom = typeof props.listStyle === "function" ? props.listStyle({ direction: dir }) : props.listStyle;
    const hasPagination = pageSize() > 0;
    return mergeStyles(
      {
        width: hasPagination ? 250 : 180,
        height: hasPagination ? Math.max(200, Math.min(pageSize(), 10) * 32 + (props.showSearch ? 56 : 0) + 84) : 200,
        minHeight: 200,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: borderColor(),
        borderRadius: token().borderRadiusLG,
        backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorBgContainer,
        overflow: "hidden",
      },
      custom,
      semantic().styles.section,
    );
  };

  const renderPane = (dir: TransferDirection) => {
    const isLeft = dir === "left";
    const filtered = () => (isLeft ? leftFiltered() : rightFiltered());
    const selKeys = () => (isLeft ? sourceSelectedKeys() : targetSelectedKeys());
    const selSet = () => (isLeft ? sourceSelectedSet() : targetSelectedSet());
    const query = () => (isLeft ? leftSearch() : rightSearch());
    const setQuery = (v: string) => {
      if (isLeft) {
        leftSearch.set(v);
        leftPage.set(1);
      } else {
        rightSearch.set(v);
        rightPage.set(1);
      }
      props.onSearch?.(dir, v);
    };
    const page = () => (isLeft ? leftPage() : rightPage());
    const setPage = (p: number) => (isLeft ? leftPage.set(p) : rightPage.set(p));

    const totalPages = () => {
      const ps = pageSize();
      if (ps <= 0) return 1;
      return Math.max(1, Math.ceil(filtered().length / ps));
    };

    const pageOffset = () => {
      const ps = pageSize();
      if (ps <= 0) return 0;
      const p = Math.min(page(), totalPages());
      return (p - 1) * ps;
    };

    const pagedItems = computed(() => {
      const ps = pageSize();
      if (ps <= 0) return filtered();
      const offset = pageOffset();
      return filtered().slice(offset, offset + ps);
    });

    const selectableCount = computed(() => pagedItems().filter((it) => !it.disabled).length);
    const selectedInView = computed(() => pagedItems().filter((it, idx) => !it.disabled && selSet().has(getKey(it, pageOffset() + idx))).length);
    const filteredSelectedCount = computed(() => filtered().filter((it, idx) => selSet().has(getKey(it, idx))).length);
    const allChecked = () => selectableCount() > 0 && selectedInView() === selectableCount();
    const indeterminate = () => selectedInView() > 0 && selectedInView() < selectableCount();

    const title = () => props.titles?.[isLeft ? 0 : 1] ?? props.locale?.titles?.[isLeft ? 0 : 1] ?? locale().Transfer.titles[isLeft ? 0 : 1];
    const unit = () =>
      filtered().length > 1
        ? (props.locale?.itemsUnit ?? locale().Transfer.itemsUnit)
        : (props.locale?.itemUnit ?? locale().Transfer.itemUnit);
    const selectAllLabel = () => {
      const custom = props.selectAllLabels?.[isLeft ? 0 : 1];
      if (custom !== undefined) {
        return typeof custom === "function"
          ? custom({ selectedCount: filteredSelectedCount(), totalCount: filtered().length })
          : custom;
      }
      return filteredSelectedCount() > 0
        ? `${filteredSelectedCount()}/${filtered().length} ${unit()}`
        : `${filtered().length} ${unit()}`;
    };
    const searchPh = () =>
      (typeof props.showSearch === "object" && props.showSearch.placeholder) ||
      props.locale?.searchPlaceholder ||
      locale().Transfer.searchPlaceholder;
    const showCheckbox = () => !(props.oneWay && !isLeft);

    return (
      <View class={semantic().classes.section} style={paneStyle(dir)}>
        {/* Header */}
        <View
          class={semantic().classes.header}
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "center",
              height: token().controlHeightLG,
              paddingTop: 8,
              paddingBottom: 9,
              paddingHorizontal: 12,
              backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorBgContainer,
              borderBottomWidth: 1,
              borderBottomColor: token().colorSplit,
              gap: 4,
            },
            semantic().styles.header,
          )}
        >
          <If when={showSelectAll() && showCheckbox()}>
            <MiniCheckbox
              checked={allChecked()}
              indeterminate={indeterminate()}
              disabled={mergedDisabled() || selectableCount() === 0}
              onPress={() => toggleSelectAll(pagedItems(), dir)}
            />
          </If>
          {renderNode(selectAllLabel(), { fontSize: token().fontSize, color: mergedDisabled() ? token().colorTextDisabled : token().colorText })}
          <View style={{ flex: 1 }} />
          <View class={semantic().classes.title} style={semantic().styles.title}>
            {renderTintedNode(
              title(),
              () => (mergedDisabled() ? token().colorTextDisabled : token().colorText),
              { fontSize: token().fontSize, color: mergedDisabled() ? token().colorTextDisabled : token().colorText },
            )}
          </View>
        </View>

        {/* Search */}
        <If when={props.showSearch}>
          <View style={{ padding: 12 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                height: token().controlHeight,
                paddingHorizontal: 11,
                borderRadius: token().borderRadius,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: (isLeft ? leftSearchFocused() : rightSearchFocused()) && !mergedDisabled()
                  ? token().colorPrimary
                  : token().colorBorder,
                boxShadow:
                  (isLeft ? leftSearchFocused() : rightSearchFocused()) && !mergedDisabled() && token().focusOutline
                    ? `0 0 0 ${token().controlOutlineWidth}px ${token().controlOutline}`
                    : undefined,
                backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorBgContainer,
                gap: 6,
                transitionProperty: "colors",
                transitionDuration: motionDuration(token(), 200),
              }}
            >
              <Search size={12} color={token().colorTextQuaternary} />
              <BaseInput
                value={query()}
                disabled={mergedDisabled()}
                placeholder={searchPh()}
                onChange={(e) => setQuery(e.value)}
                onFocus={() => (isLeft ? leftSearchFocused.set(true) : rightSearchFocused.set(true))}
                onBlur={() => {
                  if (isLeft) leftSearchFocused.set(false);
                  else rightSearchFocused.set(false);
                  formCtx.onFieldBlur?.();
                }}
                style={{
                  flex: 1,
                  fontSize: token().fontSize,
                  color: mergedDisabled() ? token().colorTextDisabled : token().colorText,
                  placeholderColor: token().colorTextPlaceholder,
                  caretColor: token().colorPrimary,
                  backgroundColor: "transparent",
                }}
              />
              <If when={query().length > 0 && !mergedDisabled()}>
                <View onPress={() => setQuery("")} style={{ cursor: "pointer" }}>
                  <CloseCircleFilled size={12} color={token().colorTextQuaternary} />
                </View>
              </If>
            </View>
          </View>
        </If>

        {/* List Body */}
        <View class={semantic().classes.body} style={mergeStyles({ flex: 1, minHeight: 0 }, semantic().styles.body)}>
          <Scroll class={semantic().classes.list} style={mergeStyles({ flex: 1, paddingVertical: 4 }, semantic().styles.list)}>
          <If
            when={pagedItems().length > 0}
            else={
              <View style={{ padding: 24, alignItems: "center", justifyContent: "center" }}>
                {props.locale?.notFoundContent !== undefined
                  ? renderNode(props.locale.notFoundContent, { fontSize: token().fontSizeSM, color: token().colorTextDescription })
                  : (
                    <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
                      {locale().Empty.description}
                    </Text>
                  )}
              </View>
            }
          >
            <Each of={pagedItems()} key={(item, idx) => String(getKey(item, pageOffset() + idx))}>
              {(item, idx) => {
                const key = () => getKey(item(), pageOffset() + idx());
                const checked = () => selSet().has(key());
                const isRowDisabled = () => Boolean(mergedDisabled() || item().disabled);
                const isOneWayRight = () => Boolean(props.oneWay && !isLeft);
                const rmHover = signal(false);
                const rendered = () => renderItemContent(item());
                let checkboxPressHandled = false;

                return (
                  <View
                    class={semantic().classes.item}
                    onPress={() => {
                      if (checkboxPressHandled) {
                        checkboxPressHandled = false;
                        return;
                      }
                      if (isRowDisabled()) return;
                      if (showCheckbox()) toggleItem(key(), dir);
                    }}
                    hoverStyle={
                      isRowDisabled() || isOneWayRight()
                        ? undefined
                        : {
                            backgroundColor: checked()
                              ? token().controlItemBgActiveHover
                              : token().controlItemBgHover,
                          }
                    }
                    style={mergeStyles(
                      {
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        minHeight: 32,
                        gap: 8,
                        backgroundColor: checked() && showCheckbox() ? token().controlItemBgActive : "transparent",
                        cursor: isRowDisabled() ? "not-allowed" : isOneWayRight() ? "default" : "pointer",
                        transitionProperty: "background-color, color",
                        transitionDuration: 300,
                      },
                      semantic().styles.item,
                    )}
                  >
                    <If when={showCheckbox()}>
                      <MiniCheckbox
                        checked={checked()}
                        disabled={isRowDisabled()}
                        onPress={() => {
                          checkboxPressHandled = true;
                          queueMicrotask(() => {
                            checkboxPressHandled = false;
                          });
                          if (!isRowDisabled()) toggleItem(key(), dir);
                        }}
                      />
                    </If>
                    <View class={semantic().classes.itemContent} style={mergeStyles({ flex: 1 }, semantic().styles.itemContent)}>
                      {renderTintedNode(
                        rendered().node,
                        () => (isRowDisabled() ? token().colorTextDisabled : token().colorText),
                        {
                          fontSize: token().fontSize,
                          color: isRowDisabled() ? token().colorTextDisabled : token().colorText,
                        },
                      )}
                    </View>
                    <If when={isOneWayRight() && !isRowDisabled()}>
                      <View
                        onMouseEnter={() => rmHover.set(true)}
                        onMouseLeave={() => rmHover.set(false)}
                        onPress={() => moveKeys("left", [key()])}
                        style={{ padding: 0, cursor: "pointer", transitionProperty: "background-color, color", transitionDuration: 300 }}
                      >
                        <Delete size={13} color={rmHover() ? token().colorText : token().colorIcon} />
                      </View>
                    </If>
                  </View>
                );
              }}
            </Each>
          </If>
          </Scroll>
        </View>

        {/* Pagination */}
        <If when={pageSize() > 0 && filtered().length > pageSize()}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
              padding: 8,
              gap: 6,
              borderTopWidth: 1,
              borderTopColor: token().colorSplit,
            }}
          >
            <Button
              disabled={page() <= 1}
              onPress={() => setPage(Math.max(1, page() - 1))}
              style={{
                width: 22,
                height: 22,
                borderRadius: token().borderRadiusSM,
                alignItems: "center",
                justifyContent: "center",
                opacity: page() <= 1 ? 0.35 : 1,
                cursor: page() <= 1 ? "not-allowed" : "pointer",
              }}
            >
              <Left size={12} color={token().colorTextSecondary} />
            </Button>
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextSecondary }}>
              {`${Math.min(page(), totalPages())} / ${totalPages()}`}
            </Text>
            <Button
              disabled={page() >= totalPages()}
              onPress={() => setPage(Math.min(totalPages(), page() + 1))}
              style={{
                width: 22,
                height: 22,
                borderRadius: token().borderRadiusSM,
                alignItems: "center",
                justifyContent: "center",
                opacity: page() >= totalPages() ? 0.35 : 1,
                cursor: page() >= totalPages() ? "not-allowed" : "pointer",
              }}
            >
              <Right size={12} color={token().colorTextSecondary} />
            </Button>
          </View>
        </If>

        {/* Custom Footer */}
        <If when={props.footer}>
          <View
            class={semantic().classes.footer}
            style={mergeStyles(
              {
                borderTopWidth: 1,
                borderTopColor: token().colorSplit,
                padding: 8,
              },
              semantic().styles.footer,
            )}
          >
            {renderTintedNode(
              props.footer?.({ direction: dir }),
              () => token().colorText,
              { fontSize: token().fontSizeSM, color: token().colorText },
            )}
          </View>
        </If>
      </View>
    );
  };

  const rightOp = () => (props.actions ?? props.operations)?.[0];
  const leftOp = () => (props.actions ?? props.operations)?.[1];
  const canMoveRight = () => !mergedDisabled() && sourceSelectedKeys().length > 0;
  const canMoveLeft = () => !mergedDisabled() && targetSelectedKeys().length > 0;

  return (
    <View
      class={cx(props.rootClass, props.class, semantic().classes.root)}
      style={mergeStyles(
        {
          flexDirection: "row",
          alignItems: "stretch",
          gap: 8,
        },
        props.style,
        semantic().styles.root,
      )}
    >
      {renderPane("left")}

      <View
        class={semantic().classes.actions}
        style={mergeStyles(
          { gap: 4, alignItems: "center", justifyContent: "center", alignSelf: "center" },
          props.operationStyle,
          semantic().styles.actions,
        )}
      >
        <Button
          disabled={!canMoveRight()}
          onPress={() => {
            if (canMoveRight()) rightMoveWave.trigger(token().colorPrimary);
            moveKeys("right");
          }}
          focusVisibleStyle={{
            outlineWidth: 2,
            outlineOffset: 1,
            outlineColor: token().colorPrimaryBorder,
            outlineStyle: "solid",
          }}
          hoverStyle={canMoveRight() ? { backgroundColor: token().colorPrimaryHover, borderColor: token().colorPrimaryHover } : undefined}
          style={{
            position: "relative",
            minWidth: token().controlHeightSM,
            height: token().controlHeightSM,
            paddingHorizontal: rightOp() ? 8 : 0,
            borderRadius: token().borderRadiusSM,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: canMoveRight() ? token().colorPrimary : token().colorBorder,
            backgroundColor: canMoveRight() ? token().colorPrimary : token().colorBgContainerDisabled,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 4,
            cursor: canMoveRight() ? "pointer" : "not-allowed",
          }}
        >
          {rightMoveWave.view({ borderRadius: token().borderRadiusSM, borderWidth: 1 })}
          {rightOp() !== undefined
            ? renderTintedNode(
                rightOp(),
                () => (canMoveRight() ? token().colorTextLightSolid : token().colorTextDisabled),
                { fontSize: token().fontSizeSM, color: canMoveRight() ? token().colorTextLightSolid : token().colorTextDisabled },
              )
            : null}
          {config.direction() === "rtl"
            ? <Left size={12} color={canMoveRight() ? token().colorTextLightSolid : token().colorTextDisabled} />
            : <Right size={12} color={canMoveRight() ? token().colorTextLightSolid : token().colorTextDisabled} />}
        </Button>

        <If when={!props.oneWay}>
          <Button
            disabled={!canMoveLeft()}
            onPress={() => {
              if (canMoveLeft()) leftMoveWave.trigger(token().colorPrimary);
              moveKeys("left");
            }}
            focusVisibleStyle={{
              outlineWidth: 2,
              outlineOffset: 1,
              outlineColor: token().colorPrimaryBorder,
              outlineStyle: "solid",
            }}
            hoverStyle={canMoveLeft() ? { backgroundColor: token().colorPrimaryHover, borderColor: token().colorPrimaryHover } : undefined}
            style={{
              position: "relative",
              minWidth: token().controlHeightSM,
              height: token().controlHeightSM,
              paddingHorizontal: leftOp() ? 8 : 0,
              borderRadius: token().borderRadiusSM,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: canMoveLeft() ? token().colorPrimary : token().colorBorder,
              backgroundColor: canMoveLeft() ? token().colorPrimary : token().colorBgContainerDisabled,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 4,
              cursor: canMoveLeft() ? "pointer" : "not-allowed",
            }}
          >
            {leftMoveWave.view({ borderRadius: token().borderRadiusSM, borderWidth: 1 })}
            {config.direction() === "rtl"
              ? <Right size={12} color={canMoveLeft() ? token().colorTextLightSolid : token().colorTextDisabled} />
              : <Left size={12} color={canMoveLeft() ? token().colorTextLightSolid : token().colorTextDisabled} />}
            {leftOp() !== undefined
              ? renderTintedNode(
                  leftOp(),
                  () => (canMoveLeft() ? token().colorTextLightSolid : token().colorTextDisabled),
                  { fontSize: token().fontSizeSM, color: canMoveLeft() ? token().colorTextLightSolid : token().colorTextDisabled },
                )
              : null}
          </Button>
        </If>
      </View>

      {renderPane("right")}
    </View>
  );
}

export default Transfer;
