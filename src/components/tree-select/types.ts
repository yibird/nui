import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { AntdPlacement } from "../_internal";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { CheckedStrategy, TreeFieldNames, TreeKey, TreeNodeBase } from "../_utils/tree";
import type { SizeType, VariantType } from "../config-provider";
import type { ValidateStatus } from "../form/context";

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
  labelInValue?: boolean;
  treeCheckable?: boolean;
  treeCheckStrictly?: boolean;
  showCheckedStrategy?: CheckedStrategy;
  showSearch?: boolean;
  autoClearSearchValue?: boolean;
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
  maxTagPlaceholder?: JSX.Element | ((omittedValues: TreeKey[]) => JSX.Element);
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
