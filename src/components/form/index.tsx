import { Text, View, computed, context, effect, signal, untracked } from "nsh";
import type { JSX, StyleProp, TextStyle, ViewRef, ViewStyle } from "nsh";
import { renderNode } from "../_utils/render";
import { resolveSemantic, type SemanticClassNamesType, type SemanticStylesType } from "../_utils/semantic";
import { cx, mergeStyles } from "../_utils/style";
import { useToken } from "../../theme";
import { ConfigProvider, useConfig, useLocale, type SizeType, type VariantType } from "../config-provider";
import { Icon } from "../icon";
import { Tooltip } from "../tooltip";
import {
  FormActionsContext,
  FormItemInputContext,
  useFormActions,
  useFormItemInputContext,
  type FormActionsContextValue,
  type ValidateStatus,
} from "./context";

export {
  FormActionsContext,
  FormItemInputContext,
  useFormActions,
  useFormItemInputContext,
  type FormActionsContextValue,
  type ValidateStatus,
};

export type InternalNamePath = Array<string | number>;
export type NamePath = string | number | InternalNamePath;
export type FormLayout = "horizontal" | "vertical" | "inline";
export type FormLabelAlign = "left" | "right" | "start" | "end";
export type RequiredMark = boolean | "optional" | ((label: JSX.Element, info: { required: boolean }) => JSX.Element);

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
  validateFields: (nameList?: NamePath[]) => Promise<Values>;
  validate: (nameList?: NamePath[]) => Promise<Values>;
  submit: () => void;
  getFieldError: (name: NamePath) => string[];
  getFieldWarning: (name: NamePath) => string[];
  getFieldsError: (nameList?: NamePath[]) => FieldError[];
  isFieldTouched: (name: NamePath) => boolean;
  isFieldsTouched: (nameList?: NamePath[] | boolean, allFieldsTouched?: boolean) => boolean;
  isFieldValidating: (name: NamePath) => boolean;
  scrollToField: (name: NamePath) => void;
  focusField: (name: NamePath) => void;
  getFieldInstance: (name: NamePath) => ViewRef | null;
  /** @internal */
  __subscribeVersion: () => number;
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

interface RegisteredField {
  key: string;
  namePath: InternalNamePath;
  label?: string;
  rules: () => Rule[];
  dependencies: () => NamePath[];
  getRef: () => ViewRef | null;
  initialValue: () => unknown;
}

interface FormCallbacks<Values = Record<string, unknown>> {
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
  colon?: boolean;
  size?: SizeType;
  disabled?: boolean;
  variant?: VariantType;
  requiredMark?: RequiredMark;
  initialValues?: Partial<Values>;
  validateTrigger?: string | string[] | false;
  validateMessages?: Record<string, unknown>;
  scrollToFirstError?: boolean;
  rootClass?: string;
  class?: string;
  style?: StyleProp<ViewStyle>;
  classes?: SemanticClassNamesType<FormProps<Values>, FormSemanticName>;
  styles?: SemanticStylesType<FormProps<Values>, FormSemanticName, ViewStyle>;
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

export interface FormItemProps {
  name?: NamePath;
  label?: JSX.Element;
  rules?: Rule[];
  dependencies?: NamePath[];
  required?: boolean;
  help?: JSX.Element;
  extra?: JSX.Element;
  tooltip?: string;
  validateStatus?: ValidateStatus;
  hasFeedback?: boolean;
  validateTrigger?: string | string[] | false;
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

// ─── Path utilities ──────────────────────────────────────────────────────────

function toNamePath(name: NamePath): InternalNamePath {
  return Array.isArray(name) ? name : [name];
}

function pathToKey(path: InternalNamePath): string {
  return path.map((s) => String(s)).join(".");
}

function getByPath(obj: Record<string, unknown>, path: InternalNamePath): unknown {
  let cur: unknown = obj;
  for (const seg of path) {
    if (cur === null || cur === undefined || typeof cur !== "object") return undefined;
    cur = (cur as Record<string | number, unknown>)[seg];
  }
  return cur;
}

function setByPath(
  obj: Record<string, unknown>,
  path: InternalNamePath,
  value: unknown,
): Record<string, unknown> {
  if (path.length === 0) return obj;
  const clone: Record<string, unknown> = Array.isArray(obj) ? ([...obj] as unknown as Record<string, unknown>) : { ...obj };
  const [head, ...rest] = path;
  if (rest.length === 0) {
    (clone as Record<string | number, unknown>)[head] = value;
  } else {
    const existing = (clone as Record<string | number, unknown>)[head];
    const nextContainer =
      typeof rest[0] === "number"
        ? (Array.isArray(existing) ? existing : [])
        : (existing && typeof existing === "object" && !Array.isArray(existing) ? (existing as Record<string, unknown>) : {});
    (clone as Record<string | number, unknown>)[head] = setByPath(nextContainer as Record<string, unknown>, rest, value);
  }
  return clone;
}

function mergeDeep(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
  const out = { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (
      v !== null &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      out[k] !== null &&
      typeof out[k] === "object" &&
      !Array.isArray(out[k])
    ) {
      out[k] = mergeDeep(out[k] as Record<string, unknown>, v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}

// ─── Validation Engine ───────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/i;
const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const TEL_RE = /^[+]?[\d\s\-()]{5,24}$/;

function formatMsg(template: string, vars: Record<string, unknown>): string {
  return template.replace(/\$\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));
}

function resolveMsg(raw: string | (() => string) | undefined, fallback: string, vars: Record<string, unknown>): string {
  const str = typeof raw === "function" ? raw() : raw;
  return formatMsg(str ?? fallback, vars);
}

async function runSingleRule(
  rule: RuleObject,
  rawValue: unknown,
  label: string,
): Promise<string | null> {
  const value = rule.transform ? rule.transform(rawValue) : rawValue;
  const vars = {
    label,
    min: rule.min,
    max: rule.max,
    len: rule.len,
    pattern: rule.pattern ? String(rule.pattern) : "",
    enum: rule.enum ? rule.enum.join(", ") : "",
    type: rule.type ?? "",
  };

  if (rule.required) {
    const empty =
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);
    if (empty) {
      return resolveMsg(rule.message, `${label} is required`, vars);
    }
  }

  if (rule.whitespace && typeof value === "string" && value.length > 0 && value.trim().length === 0) {
    return resolveMsg(rule.message, `${label} cannot be empty`, vars);
  }

  // Skip remaining built-in checks when value is empty and not required
  const isEmpty = value === undefined || value === null || value === "";
  if (isEmpty && !rule.validator) return null;

  if (rule.type) {
    let ok = true;
    switch (rule.type) {
      case "string": ok = typeof value === "string"; break;
      case "number": ok = typeof value === "number" && Number.isFinite(value); break;
      case "integer": ok = typeof value === "number" && Number.isInteger(value); break;
      case "float": ok = typeof value === "number" && !Number.isInteger(value); break;
      case "boolean": ok = typeof value === "boolean"; break;
      case "array": ok = Array.isArray(value); break;
      case "object": ok = typeof value === "object" && value !== null && !Array.isArray(value); break;
      case "email": ok = typeof value === "string" && EMAIL_RE.test(value); break;
      case "url": ok = typeof value === "string" && URL_RE.test(value); break;
      case "hex": ok = typeof value === "string" && HEX_RE.test(value); break;
      case "tel": ok = typeof value === "string" && TEL_RE.test(value); break;
      case "date": ok = value instanceof Date && !Number.isNaN(value.getTime()); break;
      case "regexp": ok = value instanceof RegExp; break;
    }
    if (!ok) return resolveMsg(rule.message, `${label} is not a valid ${rule.type}`, vars);
  }

  if (rule.enum && !rule.enum.includes(value)) {
    return resolveMsg(rule.message, `${label} must be one of [${vars.enum}]`, vars);
  }

  if (rule.pattern && typeof value === "string" && !rule.pattern.test(value)) {
    return resolveMsg(rule.message, `${label} does not match pattern ${vars.pattern}`, vars);
  }

  if (rule.len !== undefined) {
    const length = typeof value === "string" || Array.isArray(value) ? value.length : typeof value === "number" ? value : -1;
    if (length !== rule.len) return resolveMsg(rule.message, `${label} must be ${rule.len}`, vars);
  }

  if (rule.min !== undefined) {
    const val = typeof value === "string" || Array.isArray(value) ? value.length : typeof value === "number" ? value : NaN;
    if (!Number.isNaN(val) && val < rule.min) {
      return resolveMsg(rule.message, `${label} must be at least ${rule.min}`, vars);
    }
  }

  if (rule.max !== undefined) {
    const val = typeof value === "string" || Array.isArray(value) ? value.length : typeof value === "number" ? value : NaN;
    if (!Number.isNaN(val) && val > rule.max) {
      return resolveMsg(rule.message, `${label} must be at most ${rule.max}`, vars);
    }
  }

  const validator = rule.validator;
  if (validator) {
    return new Promise<string | null>((resolve) => {
      let settled = false;
      const done = (err?: string) => {
        if (settled) return;
        settled = true;
        resolve(err ? resolveMsg(err, err, vars) : null);
      };
      try {
        const ret = validator(rule, value, (err) => done(err));
        if (ret && typeof (ret as Promise<unknown>).then === "function") {
          (ret as Promise<unknown>)
            .then(() => done())
            .catch((e) => {
              const msg = e instanceof Error ? e.message : String(e ?? "Validation error");
              done(msg);
            });
        } else if (validator.length < 3) {
          done();
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e ?? "Validation error");
        done(msg);
      }
    });
  }

  return null;
}

// ─── Form Contexts ───────────────────────────────────────────────────────────

interface FormContextValue {
  form: FormInstance;
  name: () => string | undefined;
  layout: () => FormLayout;
  labelAlign: () => FormLabelAlign;
  labelCol: () => ColLayoutSpec | undefined;
  wrapperCol: () => ColLayoutSpec | undefined;
  colon: () => boolean;
  requiredMark: () => RequiredMark;
  disabled: () => boolean;
  size: () => SizeType;
  variant: () => VariantType | undefined;
  validateTrigger: () => string | string[] | false;
}

const FormContext = context<FormContextValue | null>(null);

interface FormProviderContextValue {
  registerForm: (name: string, form: FormInstance) => () => void;
  notifyChange: (name: string, changed: Record<string, unknown>) => void;
  notifyFinish: (name: string, values: Record<string, unknown>) => void;
}

const FormProviderContext = context<FormProviderContextValue | null>(null);

// ─── useForm ─────────────────────────────────────────────────────────────────

export function useForm<Values = Record<string, unknown>>(form?: FormInstance<Values>): [FormInstance<Values>] {
  if (form) return [form];

  const version = signal(0);
  let store: Record<string, unknown> = {};
  let initialValues: Record<string, unknown> = {};
  let callbacks: FormCallbacks<Values> = {};
  let _validateMessages: Record<string, unknown> = {};
  const errors = new Map<string, string[]>();
  const warnings = new Map<string, string[]>();
  const touched = new Set<string>();
  const validating = new Set<string>();
  const fields = new Map<string, RegisteredField>();

  const bump = () => version.set(version() + 1);

  const validateSingleField = async (key: string): Promise<FieldError> => {
    const reg = fields.get(key);
    if (!reg) return { name: [key], errors: [], warnings: [] };
    const rules = reg.rules().map((r) => (typeof r === "function" ? r(instance as FormInstance) : r));
    if (rules.length === 0) {
      errors.delete(key);
      warnings.delete(key);
      return { name: reg.namePath, errors: [], warnings: [] };
    }
    validating.add(key);
    bump();

    const value = getByPath(store, reg.namePath);
    const label = reg.label ?? reg.namePath.join(".");
    const errs: string[] = [];
    const warns: string[] = [];

    for (const rule of rules) {
      const msg = await runSingleRule(rule, value, label);
      if (msg) {
        if (rule.warningOnly) warns.push(msg);
        else errs.push(msg);
      }
    }

    validating.delete(key);
    if (errs.length > 0) errors.set(key, errs);
    else errors.delete(key);
    if (warns.length > 0) warnings.set(key, warns);
    else warnings.delete(key);
    callbacks.onValidate?.(reg.namePath, errs.length === 0, errs);
    bump();
    return { name: reg.namePath, errors: errs, warnings: warns };
  };

  const instance: FormInstance<Values> = {
    getFieldValue: (name) => getByPath(store, toNamePath(name)),
    getFieldsValue: (nameList, filterFunc) => {
      if (!nameList || nameList === true) {
        if (!filterFunc) return { ...store } as Values;
        const out: Record<string, unknown> = {};
        for (const [k, f] of fields.entries()) {
          const meta = { touched: touched.has(k), errors: errors.get(k) ?? [], warnings: warnings.get(k) ?? [] };
          if (filterFunc(meta)) out[k] = getByPath(store, f.namePath);
        }
        return out as Values;
      }
      let out: Record<string, unknown> = {};
      for (const n of nameList) {
        const p = toNamePath(n);
        out = setByPath(out, p, getByPath(store, p));
      }
      return out as Values;
    },
    setFieldValue: (name, value) => {
      const p = toNamePath(name);
      const k = pathToKey(p);
      store = setByPath(store, p, value);
      touched.add(k);
      bump();
      const changed = setByPath({}, p, value);
      callbacks.onValuesChange?.(changed, { ...store } as Values);
    },
    setFieldsValue: (values) => {
      store = mergeDeep(store, values as Record<string, unknown>);
      for (const k of Object.keys(values)) touched.add(k);
      bump();
      callbacks.onValuesChange?.(values as Record<string, unknown>, { ...store } as Values);
    },
    setFields: (list) => {
      for (const item of list) {
        const p = toNamePath(item.name);
        const k = pathToKey(p);
        if ("value" in item) store = setByPath(store, p, item.value);
        if (item.touched !== undefined) {
          if (item.touched) touched.add(k);
          else touched.delete(k);
        }
        if (item.errors !== undefined) {
          if (item.errors.length > 0) errors.set(k, item.errors);
          else errors.delete(k);
        }
        if (item.warnings !== undefined) {
          if (item.warnings.length > 0) warnings.set(k, item.warnings);
          else warnings.delete(k);
        }
      }
      bump();
    },
    resetFields: (nameList) => {
      if (!nameList) {
        store = { ...initialValues };
        for (const f of fields.values()) {
          const iv = f.initialValue();
          if (iv !== undefined && getByPath(store, f.namePath) === undefined) {
            store = setByPath(store, f.namePath, iv);
          }
        }
        errors.clear();
        warnings.clear();
        touched.clear();
      } else {
        for (const n of nameList) {
          const p = toNamePath(n);
          const k = pathToKey(p);
          const f = fields.get(k);
          const iv = f?.initialValue() !== undefined ? f.initialValue() : getByPath(initialValues, p);
          store = setByPath(store, p, iv);
          errors.delete(k);
          warnings.delete(k);
          touched.delete(k);
        }
      }
      bump();
    },
    clearValidate: (nameList) => {
      if (!nameList) {
        errors.clear();
        warnings.clear();
      } else {
        for (const n of nameList) {
          const k = pathToKey(toNamePath(n));
          errors.delete(k);
          warnings.delete(k);
        }
      }
      bump();
    },
    validateFields: async (nameList) => {
      const targets = nameList
        ? nameList.map((n) => pathToKey(toNamePath(n)))
        : Array.from(fields.keys());
      const results = await Promise.all(targets.map((k) => validateSingleField(k)));
      const errorFields = results
        .filter((r) => r.errors.length > 0)
        .map((r) => ({ name: r.name, errors: r.errors }));
      if (errorFields.length > 0) {
        const entity: ValidateErrorEntity<Values> = {
          values: { ...store } as Values,
          errorFields,
          outOfDate: false,
        };
        throw entity;
      }
      return { ...store } as Values;
    },
    validate: (nameList) => instance.validateFields(nameList),
    submit: () => {
      instance
        .validateFields()
        .then((vals) => {
          callbacks.onFinish?.(vals);
        })
        .catch((err: ValidateErrorEntity<Values>) => {
          callbacks.onFinishFailed?.(err);
        });
    },
    getFieldError: (name) => errors.get(pathToKey(toNamePath(name))) ?? [],
    getFieldWarning: (name) => warnings.get(pathToKey(toNamePath(name))) ?? [],
    getFieldsError: (nameList) => {
      const keys = nameList ? nameList.map((n) => pathToKey(toNamePath(n))) : Array.from(fields.keys());
      return keys.map((k) => {
        const reg = fields.get(k);
        return {
          name: reg?.namePath ?? k.split("."),
          errors: errors.get(k) ?? [],
          warnings: warnings.get(k) ?? [],
        };
      });
    },
    isFieldTouched: (name) => touched.has(pathToKey(toNamePath(name))),
    isFieldsTouched: (nameList, allTouched = false) => {
      if (typeof nameList === "boolean") {
        const keys = Array.from(fields.keys());
        return nameList ? keys.length > 0 && keys.every((k) => touched.has(k)) : keys.some((k) => touched.has(k));
      }
      const keys = nameList ? nameList.map((n) => pathToKey(toNamePath(n))) : Array.from(fields.keys());
      return allTouched ? keys.length > 0 && keys.every((k) => touched.has(k)) : keys.some((k) => touched.has(k));
    },
    isFieldValidating: (name) => validating.has(pathToKey(toNamePath(name))),
    scrollToField: (name) => {
      const ref = fields.get(pathToKey(toNamePath(name)))?.getRef();
      ref?.reveal({ vertical: "center" });
    },
    focusField: (name) => {
      const ref = fields.get(pathToKey(toNamePath(name)))?.getRef();
      ref?.focus();
    },
    getFieldInstance: (name) => fields.get(pathToKey(toNamePath(name)))?.getRef() ?? null,
    __subscribeVersion: () => version(),
    __registerField: (entry) => {
      fields.set(entry.key, entry);
      const iv = entry.initialValue();
      if (iv !== undefined && getByPath(store, entry.namePath) === undefined) {
        store = setByPath(store, entry.namePath, iv);
      }
      return () => {
        fields.delete(entry.key);
      };
    },
    __notifyValuesChange: (changed) => {
      callbacks.onValuesChange?.(changed, { ...store } as Values);
    },
    __setCallbacks: (cbs) => {
      callbacks = cbs;
    },
    __setInitialValues: (vals) => {
      initialValues = { ...vals };
      store = mergeDeep({ ...vals }, store);
    },
    __setValidateMessages: (msgs) => {
      _validateMessages = msgs;
    },
  };

  return [instance];
}

export function useFormInstance(): FormInstance | null {
  return FormContext()?.form ?? null;
}

export function useWatch(name: NamePath, form?: FormInstance): () => unknown {
  const ctx = FormContext();
  return () => {
    const target = form ?? ctx?.form;
    if (!target) return undefined;
    target.__subscribeVersion();
    return target.getFieldValue(name);
  };
}

// ─── FormProvider ────────────────────────────────────────────────────────────

export function FormProvider(props: FormProviderProps): JSX.Element {
  const forms: Record<string, FormInstance> = {};
  const ctx: FormProviderContextValue = {
    registerForm: (name, form) => {
      forms[name] = form;
      return () => {
        delete forms[name];
      };
    },
    notifyChange: (name, changedFields) => {
      props.onFormChange?.(name, { changedFields, forms: { ...forms } });
    },
    notifyFinish: (name, values) => {
      props.onFormFinish?.(name, { values, forms: { ...forms } });
    },
  };
  return <FormProviderContext.Provider value={ctx}>{props.children}</FormProviderContext.Provider>;
}

// ─── ErrorList ───────────────────────────────────────────────────────────────

export function ErrorList(props: ErrorListProps): JSX.Element {
  const { token } = useToken();
  const errs = () => props.errors ?? [];
  const warns = () => props.warnings ?? [];
  const hasContent = () => props.help !== undefined || errs().length > 0 || warns().length > 0;

  return (
    <If when={hasContent()}>
      <View class={props.class} style={mergeStyles({ paddingTop: 2, gap: 2 }, props.style)}>
        <If when={props.help !== undefined}>
          {renderNode(props.help, {
            fontSize: token().fontSizeSM,
            color:
              props.helpStatus === "error"
                ? token().colorError
                : props.helpStatus === "warning"
                  ? token().colorWarning
                  : props.helpStatus === "success"
                    ? token().colorSuccess
                    : token().colorTextDescription,
          })}
        </If>
        <If when={props.help === undefined}>
          <Each of={errs()} key="index">
            {(msg) =>
              renderNode(msg, {
                fontSize: token().fontSizeSM,
                color: token().colorError,
              })
            }
          </Each>
          <Each of={warns()} key="index">
            {(msg) =>
              renderNode(msg, {
                fontSize: token().fontSizeSM,
                color: token().colorWarning,
              })
            }
          </Each>
        </If>
      </View>
    </If>
  );
}

// ─── FormItem ────────────────────────────────────────────────────────────────

export function FormItem(props: FormItemProps): JSX.Element {
  const { token } = useToken();
  const locale = useLocale();
  const formCtx = FormContext();

  const namePath = computed<InternalNamePath>(() => (props.name !== undefined ? toNamePath(props.name) : []));
  const fieldKey = computed(() => (props.name !== undefined ? pathToKey(namePath()) : ""));
  let fieldRef: ViewRef | null = null;

  const effectiveRules = (): Rule[] => {
    const base = props.rules ? [...props.rules] : [];
    if (props.required && !base.some((r) => typeof r === "object" && r.required)) {
      base.unshift({ required: true });
    }
    return base;
  };

  effect(() => {
    const fc = formCtx;
    const key = fieldKey();
    if (!fc || !key) return;
    return fc.form.__registerField({
      key,
      namePath: namePath(),
      label: typeof props.label === "string" || typeof props.label === "number" ? String(props.label) : key,
      rules: effectiveRules,
      dependencies: () => props.dependencies ?? [],
      getRef: () => fieldRef,
      initialValue: () => props.initialValue,
    });
  });

  const isRequired = () =>
    Boolean(
      props.required ||
        effectiveRules().some((r) => {
          const obj = typeof r === "function" ? (formCtx ? r(formCtx.form) : {}) : r;
          return Boolean(obj.required);
        }),
    );

  const errors = () => {
    const fc = formCtx;
    if (!fc || !fieldKey()) return [];
    fc.form.__subscribeVersion();
    return fc.form.getFieldError(namePath());
  };

  const warnings = () => {
    const fc = formCtx;
    if (!fc || !fieldKey()) return [];
    fc.form.__subscribeVersion();
    return fc.form.getFieldWarning(namePath());
  };

  const validating = () => {
    const fc = formCtx;
    if (!fc || !fieldKey()) return false;
    fc.form.__subscribeVersion();
    return fc.form.isFieldValidating(namePath());
  };

  const status = (): ValidateStatus => {
    if (props.validateStatus) return props.validateStatus;
    if (validating()) return "validating";
    if (errors().length > 0) return "error";
    if (warnings().length > 0) return "warning";
    return "";
  };

  const fieldValue = () => {
    const fc = formCtx;
    if (!fc || !fieldKey()) return undefined;
    fc.form.__subscribeVersion();
    return fc.form.getFieldValue(namePath());
  };

  const triggers = (): string[] => {
    const t = props.validateTrigger ?? formCtx?.validateTrigger() ?? "onChange";
    if (t === false) return [];
    return Array.isArray(t) ? t : [t];
  };

  const handleFieldChange = (val: unknown) => {
    if (!formCtx || !fieldKey()) return;
    formCtx.form.setFieldValue(namePath(), val);
    if (triggers().includes("onChange") || triggers().includes("change")) {
      void formCtx.form.validateFields([namePath()]).catch(() => {});
    }
  };

  const handleFieldBlur = () => {
    if (!formCtx || !fieldKey()) return;
    if (triggers().includes("onBlur") || triggers().includes("blur")) {
      void formCtx.form.validateFields([namePath()]).catch(() => {});
    }
  };

  const inputCtxValue = {
    id: () => fieldKey(),
    name: () => fieldKey(),
    value: () => fieldValue(),
    status,
    hasFeedback: () => Boolean(props.hasFeedback),
    isFormItemInput: () => true,
    onFieldChange: handleFieldChange,
    onFieldBlur: handleFieldBlur,
  };

  const layout = (): FormLayout => formCtx?.layout() ?? "horizontal";
  const labelAlign = (): FormLabelAlign => props.labelAlign ?? formCtx?.labelAlign() ?? "right";
  const showColon = () => (props.colon ?? formCtx?.colon() ?? true) && layout() === "horizontal";
  const reqMark = () => formCtx?.requiredMark() ?? true;

  const colPct = (col?: ColLayoutSpec): ViewStyle | undefined => {
    if (!col) return undefined;
    const style: ViewStyle = {};
    let hasRule = false;
    if (col.flex !== undefined) {
      hasRule = true;
      if (typeof col.flex === "number") {
        style.flex = col.flex;
      } else {
        const trimmed = col.flex.trim();
        if (/^\d+(?:\.\d+)?px$/i.test(trimmed)) {
          style.flexBasis = parseFloat(trimmed);
          style.flexGrow = 0;
          style.flexShrink = 0;
        } else if (
          /^\d+(?:\.\d+)?%$/.test(trimmed) ||
          trimmed === "auto" ||
          trimmed === "min-content" ||
          trimmed === "max-content" ||
          trimmed === "fit-content"
        ) {
          style.flexBasis = trimmed as ViewStyle["flexBasis"];
          style.flexGrow = 0;
          style.flexShrink = 0;
        } else {
          style.flex = trimmed;
        }
      }
    } else if (col.span !== undefined) {
      hasRule = true;
      style.width = `${(col.span / 24) * 100}%` as `${number}%`;
    }
    if (col.offset !== undefined && col.offset > 0) {
      hasRule = true;
      style.marginLeft = `${(col.offset / 24) * 100}%` as `${number}%`;
    }
    return hasRule ? style : undefined;
  };

  const resolvedWrapperColStyle = () =>
    layout() === "horizontal" ? colPct(props.wrapperCol ?? formCtx?.wrapperCol()) : undefined;

  const renderCtx: FormItemRenderContext = {
    get id() {
      return fieldKey();
    },
    get value() {
      return fieldValue();
    },
    get status() {
      return status();
    },
    onChange: handleFieldChange,
    onBlur: handleFieldBlur,
  };

  const renderControl = () => {
    if (typeof props.children === "function") {
      return untracked(() => (props.children as (ctx: FormItemRenderContext) => JSX.Element)(renderCtx));
    }
    return props.children;
  };

  const feedbackIcon = () => {
    if (!props.hasFeedback) return null;
    const st = status();
    if (st === "success") return <Icon name="check-circle-filled" size={14} color={token().colorSuccess} />;
    if (st === "error") return <Icon name="close-circle-filled" size={14} color={token().colorError} />;
    if (st === "warning") return <Icon name="exclamation-circle-filled" size={14} color={token().colorWarning} />;
    if (st === "validating") return <Icon name="loading" size={14} color={token().colorPrimary} spin />;
    return null;
  };

  if (props.hidden) return null;

  if (props.noStyle) {
    return (
      <FormItemInputContext.Provider value={inputCtxValue}>
        {renderControl()}
      </FormItemInputContext.Provider>
    );
  }

  return (
    <View
      ref={(r) => {
        fieldRef = r;
      }}
      class={cx(props.rootClass, props.class)}
      style={mergeStyles(
        {
          flexDirection: layout() === "vertical" ? "column" : "row",
          alignItems: layout() === "vertical" ? "stretch" : "flex-start",
          marginBottom: layout() === "inline" ? 0 : errors().length > 0 || warnings().length > 0 ? 12 : 20,
          gap: layout() === "vertical" ? 6 : 8,
        },
        props.style,
      )}
    >
      <If when={props.label !== undefined}>
        <View
          style={mergeStyles(
            {
              flexDirection: "row",
              alignItems: "center",
              justifyContent:
                layout() === "vertical"
                  ? "flex-start"
                  : labelAlign() === "left" || labelAlign() === "start"
                    ? "flex-start"
                    : "flex-end",
              minHeight: layout() === "vertical" ? 22 : token().controlHeight,
              flexShrink: 0,
              gap: 4,
              paddingRight: layout() === "horizontal" ? 4 : 0,
            },
            layout() === "horizontal" ? (colPct(props.labelCol ?? formCtx?.labelCol()) ?? { width: 100 }) : undefined,
          )}
        >
          <If when={reqMark() === true && isRequired()}>
            <Text style={{ fontSize: token().fontSize, color: token().colorError }}>*</Text>
          </If>
          {typeof reqMark() === "function"
            ? (reqMark() as (label: JSX.Element, info: { required: boolean }) => JSX.Element)(props.label, { required: isRequired() })
            : renderNode(props.label, { fontSize: token().fontSize, color: token().colorTextHeading } as TextStyle)}
          <If when={reqMark() === "optional" && !isRequired()}>
            <Text style={{ fontSize: token().fontSizeSM, color: token().colorTextDescription }}>
              {locale().Form.optional}
            </Text>
          </If>
          <If when={props.tooltip}>
            <Tooltip title={props.tooltip}>
              <Icon name="question-circle" size={13} color={token().colorTextDescription} />
            </Tooltip>
          </If>
          <If when={showColon()}>
            <Text style={{ fontSize: token().fontSize, color: token().colorTextHeading }}>:</Text>
          </If>
        </View>
      </If>

      <View
        style={mergeStyles(
          {
            flex:
              layout() === "inline" ||
              resolvedWrapperColStyle()?.width !== undefined ||
              resolvedWrapperColStyle()?.flex !== undefined ||
              resolvedWrapperColStyle()?.flexBasis !== undefined
                ? undefined
                : 1,
            minWidth: 0,
          },
          resolvedWrapperColStyle(),
        )}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <FormItemInputContext.Provider value={inputCtxValue}>
              {renderControl()}
            </FormItemInputContext.Provider>
          </View>
          <If when={props.hasFeedback && status() !== ""}>{feedbackIcon()}</If>
        </View>

        <ErrorList
          errors={errors()}
          warnings={warnings()}
          help={props.help}
          helpStatus={status()}
        />

        <If when={props.extra !== undefined}>
          <View style={{ paddingTop: 2 }}>
            {renderNode(props.extra, { fontSize: token().fontSizeSM, color: token().colorTextDescription })}
          </View>
        </If>
      </View>
    </View>
  );
}

// ─── FormList ────────────────────────────────────────────────────────────────

let listUidCounter = 0;

export function FormList(props: FormListProps): JSX.Element {
  const formCtx = FormContext();

  const getListValue = (): unknown[] => {
    if (!formCtx) return props.initialValue ?? [];
    formCtx.form.__subscribeVersion();
    const raw = formCtx.form.getFieldValue(props.name);
    if (Array.isArray(raw)) return raw;
    return props.initialValue ?? [];
  };

  const initialLen = untracked(() => getListValue().length);
  const keyMap = signal<number[]>(Array.from({ length: initialLen }, () => ++listUidCounter));

  effect(() => {
    const len = getListValue().length;
    const cur = untracked(() => keyMap());
    if (cur.length !== len) {
      const next = [...cur];
      while (next.length < len) next.push(++listUidCounter);
      keyMap.set(next.slice(0, len));
    }
  });

  const fields = (): FormListFieldData[] =>
    keyMap().map((k, i) => ({ key: k, name: i }));

  const operation: FormListOperation = {
    add: (defaultValue, insertIndex) => {
      if (!formCtx) return;
      const cur = [...getListValue()];
      const km = [...keyMap()];
      const idx = insertIndex !== undefined ? Math.max(0, Math.min(cur.length, insertIndex)) : cur.length;
      cur.splice(idx, 0, defaultValue);
      km.splice(idx, 0, ++listUidCounter);
      keyMap.set(km);
      formCtx.form.setFieldValue(props.name, cur);
    },
    remove: (index) => {
      if (!formCtx) return;
      const removeSet = new Set(Array.isArray(index) ? index : [index]);
      const cur = getListValue().filter((_, i) => !removeSet.has(i));
      const km = keyMap().filter((_, i) => !removeSet.has(i));
      keyMap.set(km);
      formCtx.form.setFieldValue(props.name, cur);
    },
    move: (from, to) => {
      if (!formCtx) return;
      const cur = [...getListValue()];
      const km = [...keyMap()];
      if (from < 0 || from >= cur.length || to < 0 || to >= cur.length) return;
      const [item] = cur.splice(from, 1);
      cur.splice(to, 0, item);
      const [k] = km.splice(from, 1);
      km.splice(to, 0, k);
      keyMap.set(km);
      formCtx.form.setFieldValue(props.name, cur);
    },
  };

  return <View>{props.children(fields(), operation)}</View>;
}

// ─── Form Root Component ─────────────────────────────────────────────────────

function FormComponent<Values = Record<string, unknown>>(props: FormProps<Values>): JSX.Element {
  const config = useConfig();
  const providerCtx = FormProviderContext();
  const semantic = computed(() => resolveSemantic(props, props.classes, props.styles));

  const [formInstance] = useForm<Values>(props.form);

  if (props.initialValues) {
    formInstance.__setInitialValues(props.initialValues as Record<string, unknown>);
  }

  effect(() => {
    formInstance.__setCallbacks({
      onValuesChange: (changed, all) => {
        props.onValuesChange?.(changed, all);
        if (props.name) providerCtx?.notifyChange(props.name, changed);
      },
      onFinish: (values) => {
        props.onFinish?.(values);
        if (props.name) providerCtx?.notifyFinish(props.name, values as Record<string, unknown>);
      },
      onFinishFailed: (errInfo) => {
        props.onFinishFailed?.(errInfo);
        if (props.scrollToFirstError && errInfo.errorFields[0]) {
          formInstance.scrollToField(errInfo.errorFields[0].name);
        }
      },
      onValidate: props.onValidate,
    });
  });

  effect(() => {
    if (props.validateMessages) formInstance.__setValidateMessages(props.validateMessages);
  });

  effect(() => {
    if (!providerCtx || !props.name) return;
    return providerCtx.registerForm(props.name, formInstance as FormInstance);
  });

  const ctxValue: FormContextValue = {
    form: formInstance as FormInstance,
    name: () => props.name,
    layout: () => props.layout ?? "horizontal",
    labelAlign: () => props.labelAlign ?? "right",
    labelCol: () => props.labelCol,
    wrapperCol: () => props.wrapperCol,
    colon: () => props.colon ?? true,
    requiredMark: () => props.requiredMark ?? true,
    disabled: () => Boolean(props.disabled ?? config.componentDisabled()),
    size: () => props.size ?? config.componentSize(),
    variant: () => props.variant ?? config.variant(),
    validateTrigger: () => props.validateTrigger ?? "onChange",
  };

  const actionsCtxValue: FormActionsContextValue = {
    submit: () => formInstance.submit(),
    resetFields: () => formInstance.resetFields(),
  };

  const inner = (
    <FormActionsContext.Provider value={actionsCtxValue}>
      <FormContext.Provider value={ctxValue}>
        <View
          class={cx(props.rootClass, props.class, semantic().classes.root)}
          style={mergeStyles(
            {
              flexDirection: props.layout === "inline" ? "row" : "column",
              flexWrap: props.layout === "inline" ? "wrap" : "nowrap",
              gap: props.layout === "inline" ? 16 : 0,
              alignItems: props.layout === "inline" ? "flex-start" : "stretch",
            },
            props.style,
            semantic().styles.root,
          )}
        >
          {props.children}
        </View>
      </FormContext.Provider>
    </FormActionsContext.Provider>
  );

  if (props.disabled !== undefined || props.size !== undefined || props.variant !== undefined) {
    return (
      <ConfigProvider
        componentDisabled={props.disabled}
        componentSize={props.size}
        variant={props.variant}
      >
        {inner}
      </ConfigProvider>
    );
  }
  return inner;
}

export const Form = Object.assign(FormComponent, {
  Item: FormItem,
  List: FormList,
  ErrorList,
  Provider: FormProvider,
  useForm,
  useFormInstance,
  useWatch,
});

export default Form;
