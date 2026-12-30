import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { ValidateStatus } from "../form/context";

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
  selectAllLabels?: Array<JSX.Element | ((info: { selectedCount: number; totalCount: number }) => JSX.Element)>;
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
