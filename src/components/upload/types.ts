import type { JSX, StyleProp, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";

export type UploadFileStatus = "error" | "done" | "uploading" | "removed";

export type UploadListType = "text" | "picture" | "picture-card" | "picture-circle";

export interface UploadFile<T = unknown> {
  uid: string;
  name: string;
  size?: number;
  type?: string;
  url?: string;
  thumbUrl?: string;
  status?: UploadFileStatus;
  percent?: number;
  error?: unknown;
  response?: T;
  originFileObj?: File | null;
}

export interface UploadChangeParam<T = unknown> {
  file: UploadFile<T>;
  fileList: UploadFile<T>[];
  event?: { percent: number };
}

export interface UploadRequestOption<T = unknown> {
  file: UploadFile<T>;
  filename?: string;
  action?: string;
  method?: string;
  headers?: Record<string, string>;
  data?: Record<string, unknown>;
  withCredentials?: boolean;
  onProgress?: (event: { percent: number }) => void;
  onSuccess?: (response: T) => void;
  onError?: (error: unknown) => void;
}

export interface ShowUploadListInterface<T = unknown> {
  showRemoveIcon?: boolean | ((file: UploadFile<T>) => boolean);
  showPreviewIcon?: boolean | ((file: UploadFile<T>) => boolean);
  showDownloadIcon?: boolean | ((file: UploadFile<T>) => boolean);
  removeIcon?: JSX.Element | ((file: UploadFile<T>) => JSX.Element);
  previewIcon?: JSX.Element | ((file: UploadFile<T>) => JSX.Element);
  downloadIcon?: JSX.Element | ((file: UploadFile<T>) => JSX.Element);
  extra?: JSX.Element | ((file: UploadFile<T>) => JSX.Element);
}

export type UploadSemanticName = "root" | "list" | "item" | "trigger";

export interface UploadProps<T = unknown> {
  fileList?: UploadFile<T>[];
  defaultFileList?: UploadFile<T>[];
  listType?: UploadListType;
  accept?: string;
  multiple?: boolean;
  maxCount?: number;
  disabled?: boolean;
  directory?: boolean;
  showUploadList?: boolean | ShowUploadListInterface<T>;
  action?: string | ((file: UploadFile<T>) => string);
  name?: string;
  method?: "POST" | "PUT" | "PATCH";
  headers?: Record<string, string>;
  data?: Record<string, unknown> | ((file: UploadFile<T>) => Record<string, unknown> | Promise<Record<string, unknown>>);
  withCredentials?: boolean;
  openFileDialogOnClick?: boolean;
  beforeUpload?: (
    file: UploadFile<T>,
    fileList: UploadFile<T>[],
  ) => boolean | string | Blob | File | void | Promise<boolean | string | Blob | File | void>;
  customRequest?: (options: UploadRequestOption<T>) => void;
  iconRender?: (file: UploadFile<T>, listType?: UploadListType) => JSX.Element;
  itemRender?: (
    originNode: JSX.Element,
    file: UploadFile<T>,
    fileList: UploadFile<T>[],
    actions: { remove: () => void; preview: () => void; download: () => void },
  ) => JSX.Element;
  isImageUrl?: (file: UploadFile<T>) => boolean;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<UploadProps<T>, UploadSemanticName>;
  styles?: SemanticStylesType<UploadProps<T>, UploadSemanticName, ViewStyle>;
  onChange?: (info: UploadChangeParam<T>) => void;
  onRemove?: (file: UploadFile<T>) => void | boolean | Promise<void | boolean>;
  onPreview?: (file: UploadFile<T>) => void;
  onDownload?: (file: UploadFile<T>) => void;
  onDrop?: (files: UploadFile<T>[]) => void;
  children?: JSX.Element;
}

export interface UploadDraggerProps<T = unknown> extends UploadProps<T> {
  height?: number;
}
