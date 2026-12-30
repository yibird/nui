import { batch, context, signal } from "nsh";
import type { TextStyle, ViewStyle } from "nsh";
import { createKeyedNotifier } from "../_utils/keyedNotifier";
import type { SemanticClassNames, SemanticStyles } from "../_utils/semantic";
import type { SizeType, VariantType } from "../config-provider";
import type {
  ColLayoutSpec,
  FieldError,
  FormCallbacks,
  FormInstance,
  FormLabelAlign,
  FormLayout,
  FormSemanticName,
  NamePath,
  RegisteredField,
  RequiredMark,
  ValidateErrorEntity,
} from "./types";
import { deleteByPath, getByPath, mergeDeep, pathToKey, runSingleRule, setByPath, toNamePath } from "./utils";

export interface FormContextValue {
  form: FormInstance;
  name: () => string | undefined;
  layout: () => FormLayout;
  labelAlign: () => FormLabelAlign;
  labelCol: () => ColLayoutSpec | undefined;
  wrapperCol: () => ColLayoutSpec | undefined;
  labelWrap: () => boolean;
  colon: () => boolean;
  requiredMark: () => RequiredMark;
  preserve: () => boolean;
  disabled: () => boolean;
  size: () => SizeType;
  variant: () => VariantType | undefined;
  validateTrigger: () => string | string[] | false;
  classes: () => SemanticClassNames<FormSemanticName>;
  styles: () => SemanticStyles<FormSemanticName, ViewStyle & TextStyle>;
}

export const FormContext = context<FormContextValue | null>(null);

export interface FormProviderContextValue {
  registerForm: (name: string, form: FormInstance) => () => void;
  notifyChange: (name: string, changed: Record<string, unknown>) => void;
  notifyFinish: (name: string, values: Record<string, unknown>) => void;
}

export const FormProviderContext = context<FormProviderContextValue | null>(null);

export function useForm<Values = Record<string, unknown>>(form?: FormInstance<Values>): [FormInstance<Values>] {
  if (form) return [form];

  const version = signal(0);
  const fieldNotifier = createKeyedNotifier<string>();
  let store: Record<string, unknown> = {};
  let initialValues: Record<string, unknown> = {};
  let callbacks: FormCallbacks<Values> = {};
  let validateMessages: Record<string, unknown> = {};
  const errors = new Map<string, string[]>();
  const warnings = new Map<string, string[]>();
  const touched = new Set<string>();
  const validating = new Set<string>();
  const validated = new Set<string>();
  const validateSeq = new Map<string, number>();
  const fields = new Map<string, RegisteredField>();

  const bump = () => version.set(version() + 1);

  const notifyPathKeys = (keys: string[]) => {
    if (keys.length === 0) {
      bump();
      return;
    }
    const affected = new Set<string>();
    const prefixes: string[] = [];
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i]!;
      affected.add(k);
      prefixes.push(`${k}.`);
      let dotIdx = k.lastIndexOf(".");
      while (dotIdx > 0) {
        affected.add(k.slice(0, dotIdx));
        dotIdx = k.lastIndexOf(".", dotIdx - 1);
      }
    }
    batch(() => {
      bump();
      fieldNotifier.notifyMatching((subKey) => {
        if (affected.has(subKey)) return true;
        for (let i = 0; i < prefixes.length; i += 1) {
          if (subKey.startsWith(prefixes[i]!)) return true;
        }
        return false;
      });
    });
  };

  const notifyAllFields = () => {
    batch(() => {
      bump();
      fieldNotifier.notifyAll();
    });
  };

  const validateSingleField = async (key: string, validateOnly = false, trigger?: string): Promise<FieldError> => {
    const reg = fields.get(key);
    if (!reg) return { name: [key], errors: [], warnings: [] };
    const allRules = reg.rules().map((r) => (typeof r === "function" ? r(instance as FormInstance) : r));
    const normTrig = (t?: string) => (t === "change" ? "onChange" : t === "blur" ? "onBlur" : t);
    const wanted = normTrig(trigger);
    const rules = wanted
      ? allRules.filter((r) => {
          if (r.validateTrigger === undefined) return true;
          const list = Array.isArray(r.validateTrigger) ? r.validateTrigger : [r.validateTrigger];
          return list.some((t) => normTrig(t) === wanted);
        })
      : allRules;
    if (rules.length === 0) {
      if (!validateOnly && !wanted) {
        errors.delete(key);
        warnings.delete(key);
      }
      return { name: reg.namePath, errors: [], warnings: [] };
    }
    const nextSeq = (validateSeq.get(key) ?? 0) + 1;
    if (!validateOnly) {
      validateSeq.set(key, nextSeq);
      validating.add(key);
      notifyPathKeys([key]);
    }

    const value = getByPath(store, reg.namePath);
    const label = reg.label ?? reg.namePath.join(".");
    const errs: string[] = [];
    const warns: string[] = [];
    const vf = reg.validateFirst?.() ?? false;

    if (vf === "parallel") {
      const msgs = await Promise.all(
        rules.map((rule) => runSingleRule(rule, value, label, validateMessages)),
      );
      for (let i = 0; i < rules.length; i += 1) {
        const msg = msgs[i];
        if (!msg) continue;
        if (rules[i]!.warningOnly) warns.push(msg);
        else if (errs.length === 0) errs.push(msg);
      }
    } else {
      for (const rule of rules) {
        const msg = await runSingleRule(rule, value, label, validateMessages);
        if (msg) {
          if (rule.warningOnly) warns.push(msg);
          else {
            errs.push(msg);
            if (vf === true) break;
          }
        }
      }
    }

    if (!validateOnly) {
      if (validateSeq.get(key) !== nextSeq) {
        return { name: reg.namePath, errors: errors.get(key) ?? [], warnings: warnings.get(key) ?? [] };
      }
      validating.delete(key);
      validated.add(key);
      if (errs.length > 0) errors.set(key, errs);
      else errors.delete(key);
      if (warns.length > 0) warnings.set(key, warns);
      else warnings.delete(key);
      callbacks.onValidate?.(reg.namePath, errs.length === 0, errs);
      notifyPathKeys([key]);
    }
    return { name: reg.namePath, errors: errs, warnings: warns };
  };

  const triggerDependents = (changedKeys: string[]) => {
    if (changedKeys.length === 0) return;
    const changedSet = new Set(changedKeys);
    for (const [key, reg] of fields.entries()) {
      if (changedSet.has(key)) continue;
      const deps = reg.dependencies();
      if (deps.length === 0) continue;
      const hit = deps.some((d) => changedSet.has(pathToKey(toNamePath(d))));
      if (hit && (touched.has(key) || errors.has(key) || warnings.has(key))) {
        void validateSingleField(key);
      }
    }
  };

  const clearFieldValidation = (key: string) => {
    errors.delete(key);
    warnings.delete(key);
    validated.delete(key);
  };

  const collectChangedKeys = (obj: Record<string, unknown>, prefix = ""): string[] => {
    const out: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const full = prefix ? `${prefix}.${k}` : k;
      out.push(full);
      if (v && typeof v === "object" && !Array.isArray(v)) {
        out.push(...collectChangedKeys(v as Record<string, unknown>, full));
      }
    }
    return out;
  };

  const instance: FormInstance<Values> = {
    getFieldValue: (name) => getByPath(store, toNamePath(name)),
    getFieldsValue: (nameList, filterFunc) => {
      if (!nameList || nameList === true) {
        if (!filterFunc) return { ...store } as Values;
        let out: Record<string, unknown> = {};
        for (const [k, f] of fields.entries()) {
          const meta = { touched: touched.has(k), errors: errors.get(k) ?? [], warnings: warnings.get(k) ?? [] };
          if (filterFunc(meta)) out = setByPath(out, f.namePath, getByPath(store, f.namePath));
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
      clearFieldValidation(k);
      notifyPathKeys([k]);
      triggerDependents([k]);
    },
    setFieldsValue: (values) => {
      store = mergeDeep(store, values as Record<string, unknown>);
      const keys = collectChangedKeys(values as Record<string, unknown>);
      for (const k of keys) {
        touched.add(k);
        clearFieldValidation(k);
      }
      notifyPathKeys(keys);
      triggerDependents(keys);
    },
    setFields: (list) => {
      const mutatedKeys: string[] = [];
      for (const item of list) {
        const p = toNamePath(item.name);
        const k = pathToKey(p);
        mutatedKeys.push(k);
        if ("value" in item) {
          store = setByPath(store, p, item.value);
          if (item.errors === undefined) errors.delete(k);
          if (item.warnings === undefined) warnings.delete(k);
        }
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
      notifyPathKeys(mutatedKeys);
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
        validating.clear();
        validated.clear();
        for (const k of validateSeq.keys()) {
          validateSeq.set(k, (validateSeq.get(k) ?? 0) + 1);
        }
        notifyAllFields();
      } else {
        const resetKeys: string[] = [];
        for (const n of nameList) {
          const p = toNamePath(n);
          const k = pathToKey(p);
          resetKeys.push(k);
          const f = fields.get(k);
          const iv = f?.initialValue() !== undefined ? f.initialValue() : getByPath(initialValues, p);
          store = setByPath(store, p, iv);
          errors.delete(k);
          warnings.delete(k);
          touched.delete(k);
          validating.delete(k);
          validated.delete(k);
          validateSeq.set(k, (validateSeq.get(k) ?? 0) + 1);
        }
        notifyPathKeys(resetKeys);
      }
    },
    clearValidate: (nameList) => {
      if (!nameList) {
        errors.clear();
        warnings.clear();
        validating.clear();
        validated.clear();
        for (const k of validateSeq.keys()) {
          validateSeq.set(k, (validateSeq.get(k) ?? 0) + 1);
        }
        notifyAllFields();
      } else {
        const clearedKeys: string[] = [];
        for (const n of nameList) {
          const k = pathToKey(toNamePath(n));
          clearedKeys.push(k);
          errors.delete(k);
          warnings.delete(k);
          validating.delete(k);
          validated.delete(k);
          validateSeq.set(k, (validateSeq.get(k) ?? 0) + 1);
        }
        notifyPathKeys(clearedKeys);
      }
    },
    validateFields: async (nameList, options) => {
      const targets = nameList
        ? nameList.map((n) => pathToKey(toNamePath(n)))
        : Array.from(fields.keys());
      const validateOnly = Boolean(options?.validateOnly);
      const trigger = options?.__trigger;
      const results = await Promise.all(targets.map((k) => validateSingleField(k, validateOnly, trigger)));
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
    validate: (nameList, options) => instance.validateFields(nameList, options),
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
    scrollToField: (name, options) => {
      const ref = fields.get(pathToKey(toNamePath(name)))?.getRef();
      const vertical =
        options?.block === "start"
          ? "start"
          : options?.block === "end"
            ? "end"
            : options?.block === "nearest"
              ? "nearest"
              : "center";
      ref?.reveal({ vertical });
    },
    focusField: (name) => {
      const reg = fields.get(pathToKey(toNamePath(name)));
      const inputEl = reg?.getInputRef?.();
      if (inputEl?.focus) inputEl.focus();
      else reg?.getRef()?.focus();
    },
    getFieldInstance: (name) => fields.get(pathToKey(toNamePath(name)))?.getRef() ?? null,
    __isFieldValidated: (name) => validated.has(pathToKey(toNamePath(name))),
    __subscribeVersion: () => version(),
    __subscribeField: (name) => fieldNotifier.subscribe(pathToKey(toNamePath(name))),
    __registerField: (entry) => {
      fields.set(entry.key, entry);
      const iv = entry.initialValue();
      if (iv !== undefined && getByPath(store, entry.namePath) === undefined) {
        store = setByPath(store, entry.namePath, iv);
        queueMicrotask(() => notifyPathKeys([entry.key]));
      }
      return () => {
        fields.delete(entry.key);
        if (entry.preserve && entry.preserve() === false) {
          store = deleteByPath(store, entry.namePath);
          errors.delete(entry.key);
          warnings.delete(entry.key);
          touched.delete(entry.key);
          validating.delete(entry.key);
          validated.delete(entry.key);
          queueMicrotask(() => notifyPathKeys([entry.key]));
        }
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
      queueMicrotask(() => notifyAllFields());
    },
    __setValidateMessages: (msgs) => {
      validateMessages = msgs;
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
    const path = toNamePath(name);
    if (path.length === 0) {
      target.__subscribeVersion();
      return target.getFieldsValue();
    }
    if (target.__subscribeField) target.__subscribeField(name);
    else target.__subscribeVersion();
    return target.getFieldValue(name);
  };
}
