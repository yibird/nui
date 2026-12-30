import type { ViewStyle } from "nsh";
import type { ColLayoutSpec, InternalNamePath, NamePath, RuleObject } from "./types";

// ─── Path utilities ──────────────────────────────────────────────────────────

export function toNamePath(name: NamePath): InternalNamePath {
  return Array.isArray(name) ? name : [name];
}

export function pathToKey(path: InternalNamePath): string {
  return path.map((s) => String(s)).join(".");
}

export function getByPath(obj: Record<string, unknown>, path: InternalNamePath): unknown {
  let cur: unknown = obj;
  for (const seg of path) {
    if (cur === null || cur === undefined || typeof cur !== "object") return undefined;
    cur = (cur as Record<string | number, unknown>)[seg];
  }
  return cur;
}

export function setByPath(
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

export function deleteByPath(
  obj: Record<string, unknown>,
  path: InternalNamePath,
): Record<string, unknown> {
  if (path.length === 0) return obj;
  const clone: Record<string, unknown> = Array.isArray(obj) ? ([...obj] as unknown as Record<string, unknown>) : { ...obj };
  const [head, ...rest] = path;
  if (rest.length === 0) {
    delete (clone as Record<string | number, unknown>)[head];
  } else {
    const existing = (clone as Record<string | number, unknown>)[head];
    if (existing && typeof existing === "object") {
      (clone as Record<string | number, unknown>)[head] = deleteByPath(existing as Record<string, unknown>, rest);
    }
  }
  return clone;
}

export function mergeDeep(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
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

// ─── Grid column helper ──────────────────────────────────────────────────────

const FLEX_PX_RE = /^\d+(?:\.\d+)?px$/i;
const FLEX_PCT_RE = /^\d+(?:\.\d+)?%$/;

export function resolveColStyle(col?: ColLayoutSpec): ViewStyle | undefined {
  if (!col) return undefined;
  const style: ViewStyle = {};
  let hasRule = false;
  if (col.flex !== undefined) {
    hasRule = true;
    if (typeof col.flex === "number") {
      style.flex = col.flex;
    } else {
      const trimmed = col.flex.trim();
      if (FLEX_PX_RE.test(trimmed)) {
        style.flexBasis = parseFloat(trimmed);
        style.flexGrow = 0;
        style.flexShrink = 0;
      } else if (
        FLEX_PCT_RE.test(trimmed) ||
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
}

// ─── Validation Engine ───────────────────────────────────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/i;
const HEX_RE = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const TEL_RE = /^[+]?[\d\s\-()]{5,24}$/;
const MSG_VAR_RE = /\$\{(\w+)\}/g;

function formatMsg(template: string, vars: Record<string, unknown>): string {
  return template.replace(MSG_VAR_RE, (_, key: string) => String(vars[key] ?? ""));
}

function resolveMsg(raw: string | (() => string) | undefined, fallback: string, vars: Record<string, unknown>): string {
  const str = typeof raw === "function" ? raw() : raw;
  return formatMsg(str ?? fallback, vars);
}

function lookupValidateMsg(
  messages: Record<string, unknown> | undefined,
  path: string[],
  fallback: string,
): string {
  let cur: unknown = messages;
  for (const seg of path) {
    if (!cur || typeof cur !== "object") return fallback;
    cur = (cur as Record<string, unknown>)[seg];
  }
  return typeof cur === "string" ? cur : fallback;
}

export async function runSingleRule(
  rule: RuleObject,
  rawValue: unknown,
  label: string,
  messages?: Record<string, unknown>,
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
      return resolveMsg(
        rule.message,
        lookupValidateMsg(messages, ["required"], `${label} is required`),
        vars,
      );
    }
  }

  if (rule.whitespace && typeof value === "string" && value.length > 0 && value.trim().length === 0) {
    return resolveMsg(
      rule.message,
      lookupValidateMsg(messages, ["whitespace"], `${label} cannot be empty`),
      vars,
    );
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
      case "float": ok = typeof value === "number" && Number.isFinite(value) && !Number.isInteger(value); break;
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
    if (!ok) {
      return resolveMsg(
        rule.message,
        lookupValidateMsg(messages, ["types", rule.type], `${label} is not a valid ${rule.type}`),
        vars,
      );
    }
  }

  if (rule.enum && !rule.enum.includes(value)) {
    return resolveMsg(
      rule.message,
      lookupValidateMsg(messages, ["enum"], `${label} must be one of [${vars.enum}]`),
      vars,
    );
  }

  if (rule.pattern && typeof value === "string" && !rule.pattern.test(value)) {
    return resolveMsg(
      rule.message,
      lookupValidateMsg(messages, ["pattern", "mismatch"], `${label} does not match pattern ${vars.pattern}`),
      vars,
    );
  }

  const category = Array.isArray(value)
    ? "array"
    : typeof value === "number"
      ? "number"
      : "string";

  if (rule.len !== undefined) {
    const length = typeof value === "string" || Array.isArray(value) ? value.length : typeof value === "number" ? value : -1;
    if (length !== rule.len) {
      return resolveMsg(
        rule.message,
        lookupValidateMsg(messages, [category, "len"], `${label} must be ${rule.len}`),
        vars,
      );
    }
  }

  if (rule.min !== undefined) {
    const val = typeof value === "string" || Array.isArray(value) ? value.length : typeof value === "number" ? value : NaN;
    if (!Number.isNaN(val) && val < rule.min) {
      return resolveMsg(
        rule.message,
        lookupValidateMsg(messages, [category, "min"], `${label} must be at least ${rule.min}`),
        vars,
      );
    }
  }

  if (rule.max !== undefined) {
    const val = typeof value === "string" || Array.isArray(value) ? value.length : typeof value === "number" ? value : NaN;
    if (!Number.isNaN(val) && val > rule.max) {
      return resolveMsg(
        rule.message,
        lookupValidateMsg(messages, [category, "max"], `${label} must be at most ${rule.max}`),
        vars,
      );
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
