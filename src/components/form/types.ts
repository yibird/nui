import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import type { SemanticClassNamesType, SemanticStylesType } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";
import type { ValidateStatus } from "./context";

export type InternalNamePath = Array<string | number>;

export type NamePath = string | number | InternalNamePath;

export type FormLayout = "horizontal" | "vertical" | "inline";

export type FormLabelAlign = "left" | "right" | "start" | "end";

export type RequiredMark =
  | boolean
  | "optional"
  | "hidden"
  | ((label: JSX.Element, info: { required: boolean }) => JSX.Element);

export type RuleType =
  | "string"
  | "number"
  | "boolean"
  | "integer"
  | "float"
  | "array"
  | "object"
  | "email"
  | "url"
  | "hex"
  | "tel"
  | "date"
  | "regexp";

export interface RuleObject {
  required?: boolean;
  message?: string | (() => string);
  type?: RuleType;
  min?: number;
  max?: number;
  len?: number;
  pattern?: RegExp;
  enum?: unknown[];
  whitespace?: boolean;
  warningOnly?: boolean;
  transform?: (value: unknown) => unknown;
  validator?: (
    rule: RuleObject,
    value: unknown,
    callback: (error?: string) => void,
  ) => Promise<void | unknown> | void;
  validateTrigger?: string | string[];
}

export type Rule = RuleObject | ((form: FormInstance) => RuleObject);

export interface FieldError {
  name: InternalNamePath;
  errors: string[];
  warnings: string[];
}

export interface FieldData {
  name: NamePath;
  value?: unknown;
  touched?: boolean;
  validating?: boolean;
  errors?: string[];
  warnings?: string[];
}

export interface ValidateErrorEntity<Values = Record<string, unknown>> {
  values: Values;
  errorFields: Array<{ name: InternalNamePath; errors: string[] }>;
  outOfDate: boolean;
}

export interface ColLayoutSpec {
  span?: number;
  offset?: number;
  flex?: number | string;
}

export interface ValidateFieldsOptions {
  validateOnly?: boolean;
  recursive?: boolean;
  /** @internal */
  __trigger?: string;
}

export interface ScrollToFieldOptions {
  block?: "start" | "center" | "end" | "nearest";
  behavior?: "auto" | "smooth";
}

export interface FormInstance<Values = Record<string, unknown>> {
  getFieldValue: (name: NamePath) => unknown;
  getFieldsValue: (
    nameList?: NamePath[] | true,
    filterFunc?: (meta: { touched: boolean; errors: string[]; warnings: string[] }) => boolean,
  ) => Values;
  setFieldValue: (name: NamePath, value: unknown) => void;
  setFieldsValue: (values: Partial<Values> | Record<string, unknown>) => void;
  setFields: (fields: FieldData[]) => void;
  resetFields: (nameList?: NamePath[]) => void;
  clearValidate: (nameList?: NamePath[]) => void;
  validateFields: (nameList?: NamePath[], options?: ValidateFieldsOptions) => Promise<Values>;
  validate: (nameList?: NamePath[], options?: ValidateFieldsOptions) => Promise<Values>;
  submit: () => void;
  getFieldError: (name: NamePath) => string[];
  getFieldWarning: (name: NamePath) => string[];
  getFieldsError: (nameList?: NamePath[]) => FieldError[];
  isFieldTouched: (name: NamePath) => boolean;
  isFieldsTouched: (nameList?: NamePath[] | boolean, allFieldsTouched?: boolean) => boolean;
  isFieldValidating: (name: NamePath) => boolean;
  scrollToField: (name: NamePath, options?: ScrollToFieldOptions) => void;
  focusField: (name: NamePath) => void;
  getFieldInstance: (name: NamePath) => ViewRef | null;
  /** @internal */
  __isFieldValidated?: (name: NamePath) => boolean;
  /** @internal */
  __subscribeVersion: () => number;
  /** @internal */
  __subscribeField?: (name: NamePath) => number;
  /** @internal */
  __registerField: (entry: RegisteredField) => () => void;
  /** @internal */
  __notifyValuesChange: (changed: Record<string, unknown>) => void;
  /** @internal */
  __setCallbacks: (cbs: FormCallbacks<Values>) => void;
  /** @internal */
  __setInitialValues: (vals: Record<string, unknown>) => void;
  /** @internal */
  __setValidateMessages: (msgs: Record<string, unknown>) => void;
}

export interface RegisteredField {
  key: string;
  namePath: InternalNamePath;
  label?: string;
  rules: () => Rule[];
  dependencies: () => NamePath[];
  validateFirst?: () => boolean | "parallel";
  preserve?: () => boolean;
  getRef: () => ViewRef | null;
  getInputRef?: () => { focus?: () => void } | null;
  initialValue: () => unknown;
}

export interface FormCallbacks<Values = Record<string, unknown>> {
  onValuesChange?: (changedValues: Record<string, unknown>, allValues: Values) => void;
  onFinish?: (values: Values) => void;
  onFinishFailed?: (errorInfo: ValidateErrorEntity<Values>) => void;
  onValidate?: (name: InternalNamePath, status: boolean, errors: string[]) => void;
}

export type FormSemanticName = "root" | "label" | "content" | "help" | "helpItem" | "extra";

export interface FormProps<Values = Record<string, unknown>> {
  form?: FormInstance<Values>;
  name?: string;
  layout?: FormLayout;
  labelAlign?: FormLabelAlign;
  labelCol?: ColLayoutSpec;
  wrapperCol?: ColLayoutSpec;
  labelWrap?: boolean;
  colon?: boolean;
  size?: SizeType;
  disabled?: boolean;
  variant?: VariantType;
  requiredMark?: RequiredMark;
  preserve?: boolean;
  initialValues?: Partial<Values>;
  validateTrigger?: string | string[] | false;
  validateMessages?: Record<string, unknown>;
  scrollToFirstError?: boolean | ScrollToFieldOptions;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<FormProps<Values>, FormSemanticName>;
  styles?: SemanticStylesType<FormProps<Values>, FormSemanticName, ViewStyle & TextStyle>;
  onFinish?: (values: Values) => void;
  onFinishFailed?: (errorInfo: ValidateErrorEntity<Values>) => void;
  onValuesChange?: (changedValues: Record<string, unknown>, allValues: Values) => void;
  onValidate?: (name: InternalNamePath, status: boolean, errors: string[]) => void;
  children?: JSX.Element;
}

export interface FormItemRenderContext {
  id: string;
  value: unknown;
  status: ValidateStatus;
  onChange: (value: unknown) => void;
  onBlur: () => void;
}

export type FormItemTooltip = string | { title: JSX.Element; icon?: JSX.Element };

export interface FormItemProps {
  name?: NamePath;
  label?: JSX.Element;
  layout?: FormLayout;
  labelWrap?: boolean;
  rules?: Rule[];
  dependencies?: NamePath[];
  required?: boolean;
  help?: JSX.Element;
  extra?: JSX.Element;
  tooltip?: FormItemTooltip;
  validateStatus?: ValidateStatus;
  hasFeedback?: boolean;
  validateTrigger?: string | string[] | false;
  validateFirst?: boolean | "parallel";
  preserve?: boolean;
  initialValue?: unknown;
  labelCol?: ColLayoutSpec;
  wrapperCol?: ColLayoutSpec;
  labelAlign?: FormLabelAlign;
  colon?: boolean;
  noStyle?: boolean;
  hidden?: boolean;
  valuePropName?: string;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  children?: JSX.Element | ((ctx: FormItemRenderContext) => JSX.Element);
}

export interface FormListFieldData {
  key: number;
  name: number;
}

export interface FormListOperation {
  add: (defaultValue?: unknown, insertIndex?: number) => void;
  remove: (index: number | number[]) => void;
  move: (from: number, to: number) => void;
}

export interface FormListProps {
  name: NamePath;
  initialValue?: unknown[];
  children: (fields: FormListFieldData[], operation: FormListOperation) => JSX.Element;
}

export interface ErrorListProps {
  errors?: JSX.Element[];
  warnings?: JSX.Element[];
  help?: JSX.Element;
  helpStatus?: ValidateStatus;
  class?: string;
  style?: StyleProp<ViewStyle>;
}

export interface FormProviderProps {
  onFormChange?: (name: string, info: { changedFields: Record<string, unknown>; forms: Record<string, FormInstance> }) => void;
  onFormFinish?: (name: string, info: { values: Record<string, unknown>; forms: Record<string, FormInstance> }) => void;
  children?: JSX.Element;
}
