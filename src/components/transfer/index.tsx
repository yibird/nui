import { Button, Input as BaseInput } from "nsh/base";
import { Scroll, Text, View, computed, signal } from "nsh";
import type { JSX, StyleProp, ViewStyle } from "nsh";
import { useMergedState } from "../_hooks";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { useConfig, useLocale } from "../config-provider";
import { useFormItemInputContext, type ValidateStatus } from "../form/context";
import { Icon } from "../icon";

export type TransferKey = string | number;
export type TransferDirection = "left" | "right";

export interface TransferItem {
  key?: TransferKey;
  title?: string;
  description?: string;
  disabled?: boolean;
  [name: string]: unknown;
}

export interface TransferRenderResultObject {
  label: JSX.Element;
  value: string;
}

export type TransferRenderResult = JSX.Element | TransferRenderResultObject | string | null;

export interface TransferSearchOption {
  placeholder?: string;
  defaultValue?: string;
}

export type TransferPaginationType =
  | boolean
  | {
      pageSize?: number;
      simple?: boolean;
    };

export type TransferSemanticName =
  | "root"
  | "section"
  | "header"
  | "title"
  | "body"
  | "list"
  | "item"
  | "itemContent"
  | "footer"
  | "actions";

export interface TransferProps<RecordType extends TransferItem = TransferItem> {
  dataSource?: RecordType[];
  targetKeys?: TransferKey[];
  defaultTargetKeys?: TransferKey[];
  selectedKeys?: TransferKey[];
  defaultSelectedKeys?: TransferKey[];
  render?: (item: RecordType) => TransferRenderResult;
  titles?: JSX.Element[];
  operations?: JSX.Element[];
  actions?: JSX.Element[];
  showSearch?: boolean | TransferSearchOption;
  filterOption?: (inputValue: string, item: RecordType, direction: TransferDirection) => boolean;
  showSelectAll?: boolean;
  oneWay?: boolean;
  pagination?: TransferPaginationType;
  disabled?: boolean;
  status?: "" | "error" | "warning" | ValidateStatus;
  listStyle?: ViewStyle | ((info: { direction: TransferDirection }) => ViewStyle);
  operationStyle?: ViewStyle;
  rowKey?: (record: RecordType) => TransferKey;
  footer?: (info: { direction: TransferDirection }) => JSX.Element;
  locale?: {
    titles?: [string, string];
    searchPlaceholder?: string;
    itemUnit?: string;
    itemsUnit?: string;
    notFoundContent?: JSX.Element;
  };
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<TransferProps<RecordType>, TransferSemanticName>;
  styles?: SemanticStylesType<TransferProps<RecordType>, TransferSemanticName, ViewStyle>;
  onChange?: (targetKeys: TransferKey[], direction: TransferDirection, moveKeys: TransferKey[]) => void;
  onSelectChange?: (sourceSelectedKeys: TransferKey[], targetSelectedKeys: TransferKey[]) => void;
  onSearch?: (direction: TransferDirection, value: string) => void;
}

function isRenderObj(res: TransferRenderResult): res is TransferRenderResultObject {
  return typeof res === "object" && res !== null && !Array.isArray(res) && "label" in res && "value" in res;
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
  const leftPage = signal(1);
  const rightPage = signal(1);

  const splitLists = computed(() => {
    const all = props.dataSource ?? [];
    const targetSet = new Set(targetKeys());
    const source: RecordType[] = [];
    const target: RecordType[] = [];
    all.forEach((item) => {
      if (targetSet.has(getKey(item))) target.push(item);
      else source.push(item);
    });
    return { source, target };
  });

  const filterList = (list: RecordType[], query: string, dir: TransferDirection): RecordType[] => {
    const q = query.trim();
    if (!q) return list;
    return list.filter((item) => {
      if (props.filterOption) return props.filterOption(q, item, dir);
      const { text } = renderItemContent(item);
      return (
        text.toLowerCase().includes(q.toLowerCase()) ||
        (item.title ?? "").toLowerCase().includes(q.toLowerCase()) ||
        (item.description ?? "").toLowerCase().includes(q.toLowerCase())
      );
    });
  };

  const leftFiltered = computed(() => filterList(splitLists().source, leftSearch(), "left"));
  const rightFiltered = computed(() => filterList(splitLists().target, rightSearch(), "right"));

  const sourceSelectedKeys = computed(() => {
    const set = new Set(splitLists().source.map((it) => getKey(it)));
    return selectedKeys().filter((k) => set.has(k));
  });

  const targetSelectedKeys = computed(() => {
    const set = new Set(splitLists().target.map((it) => getKey(it)));
    return selectedKeys().filter((k) => set.has(k));
  });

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
    const selectableKeys = items.filter((it) => !it.disabled).map((it) => getKey(it));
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
      (dir === "right" ? sourceSelectedKeys() : targetSelectedKeys()).filter((k) => {
        const list = dir === "right" ? splitLists().source : splitLists().target;
        const found = list.find((it) => getKey(it) === k);
        return found && !found.disabled;
      });
    if (keysToMove.length === 0) return;

    const moveSet = new Set(keysToMove);
    const prevSourceSel = sourceSelectedKeys();
    const prevTargetSel = targetSelectedKeys();
    const nextTargets =
      dir === "right"
        ? [...targetKeys(), ...keysToMove.filter((k) => !targetKeys().includes(k))]
        : targetKeys().filter((k) => !moveSet.has(k));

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
    return mergeStyles(
      {
        width: 220,
        height: 260,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: borderColor(),
        borderRadius: token().borderRadiusLG,
        backgroundColor: token().colorBgContainer,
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

    const pagedItems = () => {
      const ps = pageSize();
      if (ps <= 0) return filtered();
      const p = Math.min(page(), totalPages());
      return filtered().slice((p - 1) * ps, p * ps);
    };

    const selectableCount = () => pagedItems().filter((it) => !it.disabled).length;
    const selectedInView = () => pagedItems().filter((it) => !it.disabled && selKeys().includes(getKey(it))).length;
    const allChecked = () => selectableCount() > 0 && selectedInView() === selectableCount();
    const indeterminate = () => selectedInView() > 0 && selectedInView() < selectableCount();

    const title = () => props.titles?.[isLeft ? 0 : 1] ?? props.locale?.titles?.[isLeft ? 0 : 1] ?? locale().Transfer.titles[isLeft ? 0 : 1];
    const unit = () =>
      filtered().length > 1
        ? (props.locale?.itemsUnit ?? locale().Transfer.itemsUnit)
        : (props.locale?.itemUnit ?? locale().Transfer.itemUnit);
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
              height: 40,
              paddingHorizontal: 12,
              borderBottomWidth: 1,
              borderBottomColor: token().colorSplit,
              gap: 8,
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
          <Text style={{ fontSize: token().fontSize, color: token().colorTextSecondary }}>
            {selKeys().length > 0 ? `${selKeys().length}/${filtered().length} ${unit()}` : `${filtered().length} ${unit()}`}
          </Text>
          <View style={{ flex: 1 }} />
          <View class={semantic().classes.title} style={semantic().styles.title}>
            {renderNode(title(), { fontSize: token().fontSize, color: token().colorText })}
          </View>
        </View>

        {/* Search */}
        <If when={props.showSearch}>
          <View style={{ padding: 8, borderBottomWidth: 1, borderBottomColor: token().colorSplit }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                height: 28,
                paddingHorizontal: 8,
                borderRadius: token().borderRadiusSM,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: token().colorBorder,
                backgroundColor: mergedDisabled() ? token().colorBgContainerDisabled : token().colorBgContainer,
                gap: 6,
              }}
            >
              <Icon name="search" size={12} color={token().colorTextQuaternary} />
              <BaseInput
                value={query()}
                disabled={mergedDisabled()}
                placeholder={searchPh()}
                onChange={(e) => setQuery(e.value)}
                style={{
                  flex: 1,
                  fontSize: token().fontSizeSM,
                  color: token().colorText,
                  backgroundColor: "transparent",
                }}
              />
              <If when={query().length > 0 && !mergedDisabled()}>
                <View onPress={() => setQuery("")} style={{ cursor: "pointer" }}>
                  <Icon name="close-circle-filled" size={12} color={token().colorTextQuaternary} />
                </View>
              </If>
            </View>
          </View>
        </If>

        {/* List Body */}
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
            <Each of={pagedItems()} key={(item, idx) => String(getKey(item, idx))}>
              {(item, idx) => {
                const key = () => getKey(item(), idx());
                const checked = () => selKeys().includes(key());
                const isRowDisabled = () => Boolean(mergedDisabled() || item().disabled);
                const rendered = () => renderItemContent(item());

                return (
                  <View
                    class={semantic().classes.item}
                    onPress={() => {
                      if (isRowDisabled()) return;
                      if (showCheckbox()) toggleItem(key(), dir);
                    }}
                    hoverStyle={isRowDisabled() ? undefined : { backgroundColor: token().controlItemBgHover }}
                    style={mergeStyles(
                      {
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        minHeight: 32,
                        gap: 8,
                        opacity: isRowDisabled() ? 0.5 : 1,
                        cursor: isRowDisabled() ? "not-allowed" : "pointer",
                      },
                      semantic().styles.item,
                    )}
                  >
                    <If when={showCheckbox()}>
                      <MiniCheckbox
                        checked={checked()}
                        disabled={isRowDisabled()}
                        onPress={() => toggleItem(key(), dir)}
                      />
                    </If>
                    <View class={semantic().classes.itemContent} style={mergeStyles({ flex: 1 }, semantic().styles.itemContent)}>
                      {renderNode(rendered().node, {
                        fontSize: token().fontSize,
                        color: isRowDisabled() ? token().colorTextDisabled : token().colorText,
                      })}
                    </View>
                    <If when={props.oneWay && !isLeft && !isRowDisabled()}>
                      <View
                        onPress={() => moveKeys("left", [key()])}
                        style={{ padding: 2, cursor: "pointer" }}
                      >
                        <Icon name="delete" size={13} color={token().colorTextSecondary} />
                      </View>
                    </If>
                  </View>
                );
              }}
            </Each>
          </If>
        </Scroll>

        {/* Pagination */}
        <If when={pageSize() > 0 && filtered().length > pageSize()}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "flex-end",
              paddingHorizontal: 8,
              paddingVertical: 4,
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
              <Icon name="left" size={12} color={token().colorTextSecondary} />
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
              <Icon name="right" size={12} color={token().colorTextSecondary} />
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
            {renderNode(props.footer?.({ direction: dir }), { fontSize: token().fontSizeSM, color: token().colorText })}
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
          alignItems: "center",
          gap: 10,
        },
        props.style,
        semantic().styles.root,
      )}
    >
      {renderPane("left")}

      <View
        class={semantic().classes.actions}
        style={mergeStyles(
          { gap: 6, alignItems: "center", justifyContent: "center" },
          props.operationStyle,
          semantic().styles.actions,
        )}
      >
        <Button
          disabled={!canMoveRight()}
          onPress={() => moveKeys("right")}
          style={{
            minWidth: 28,
            height: 28,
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
          {rightOp() !== undefined
            ? renderNode(rightOp(), { fontSize: token().fontSizeSM, color: canMoveRight() ? "#ffffff" : token().colorTextDisabled })
            : null}
          <Icon name="right" size={12} color={canMoveRight() ? "#ffffff" : token().colorTextDisabled} />
        </Button>

        <If when={!props.oneWay}>
          <Button
            disabled={!canMoveLeft()}
            onPress={() => moveKeys("left")}
            style={{
              minWidth: 28,
              height: 28,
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
            <Icon name="left" size={12} color={canMoveLeft() ? "#ffffff" : token().colorTextDisabled} />
            {leftOp() !== undefined
              ? renderNode(leftOp(), { fontSize: token().fontSizeSM, color: canMoveLeft() ? "#ffffff" : token().colorTextDisabled })
              : null}
          </Button>
        </If>
      </View>

      {renderPane("right")}
    </View>
  );
}

export default Transfer;
