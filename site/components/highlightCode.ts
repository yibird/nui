import { createLruCache } from "nui";

export type HighlightTokenType =
  | "plain"
  | "comment"
  | "keyword"
  | "string"
  | "number"
  | "boolean"
  | "tag"
  | "attr"
  | "typeName"
  | "fn"
  | "punctuation"
  | "command"
  | "flag";

export interface HighlightToken {
  type: HighlightTokenType;
  value: string;
}

export interface HighlightPalette {
  plain: string;
  comment: string;
  keyword: string;
  string: string;
  number: string;
  boolean: string;
  tag: string;
  attr: string;
  typeName: string;
  fn: string;
  punctuation: string;
  command: string;
  flag: string;
}

export const LIGHT_HIGHLIGHT_PALETTE: HighlightPalette = {
  plain: "#1e293b",
  comment: "#64748b",
  keyword: "#cf222e",
  string: "#0a7d56",
  number: "#0550ae",
  boolean: "#0550ae",
  tag: "#116329",
  attr: "#953800",
  typeName: "#0550ae",
  fn: "#6f42c1",
  punctuation: "#57606a",
  command: "#6f42c1",
  flag: "#0550ae",
};

export const DARK_HIGHLIGHT_PALETTE: HighlightPalette = {
  plain: "#e2e8f0",
  comment: "#8b949e",
  keyword: "#ff7b72",
  string: "#7ee787",
  number: "#79c0ff",
  boolean: "#79c0ff",
  tag: "#7ee787",
  attr: "#ffa657",
  typeName: "#79c0ff",
  fn: "#d2a8ff",
  punctuation: "#94a3b8",
  command: "#d2a8ff",
  flag: "#79c0ff",
};

const JS_KEYWORDS = new Set([
  "import",
  "export",
  "from",
  "as",
  "default",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "of",
  "in",
  "while",
  "do",
  "switch",
  "case",
  "break",
  "continue",
  "type",
  "interface",
  "enum",
  "class",
  "extends",
  "implements",
  "new",
  "typeof",
  "keyof",
  "instanceof",
  "is",
  "async",
  "await",
  "try",
  "catch",
  "finally",
  "throw",
  "void",
  "readonly",
  "static",
  "public",
  "private",
  "protected",
  "declare",
  "namespace",
  "this",
  "super",
]);

const JS_LITERALS = new Set(["true", "false", "null", "undefined", "NaN", "Infinity"]);
const TS_BUILTIN_TYPES = new Set([
  "string",
  "number",
  "boolean",
  "symbol",
  "bigint",
  "object",
  "any",
  "unknown",
  "never",
  "Record",
  "Array",
  "Promise",
  "Partial",
  "Required",
  "Pick",
  "Omit",
  "Map",
  "Set",
]);

const IDENT_START_RE = /[A-Za-z_$]/;
const IDENT_PART_RE = /[A-Za-z0-9_$-]/;
const JS_IDENT_PART_RE = /[A-Za-z0-9_$]/;
const DIGIT_RE = /[0-9]/;
const WS_RE = /\s/;

function pushToken(out: HighlightToken[], type: HighlightTokenType, value: string): void {
  if (!value) return;
  const last = out[out.length - 1];
  if (last && last.type === type) {
    last.value += value;
  } else {
    out.push({ type, value });
  }
}

function skipQuoted(code: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < code.length) {
    const ch = code[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === quote) {
      return i + 1;
    }
    i += 1;
  }
  return code.length;
}

function readNumber(code: string, start: number): number {
  let i = start;
  if (code[i] === "0" && (code[i + 1] === "x" || code[i + 1] === "X" || code[i + 1] === "b" || code[i + 1] === "o")) {
    i += 2;
    while (i < code.length && /[0-9a-fA-F_]/.test(code[i])) i += 1;
    return i;
  }
  while (i < code.length && (DIGIT_RE.test(code[i]) || code[i] === "_")) i += 1;
  if (code[i] === "." && DIGIT_RE.test(code[i + 1] ?? "")) {
    i += 1;
    while (i < code.length && (DIGIT_RE.test(code[i]) || code[i] === "_")) i += 1;
  }
  if ((code[i] === "e" || code[i] === "E") && /[0-9+-]/.test(code[i + 1] ?? "")) {
    i += 1;
    if (code[i] === "+" || code[i] === "-") i += 1;
    while (i < code.length && DIGIT_RE.test(code[i])) i += 1;
  }
  return i;
}

function tokenizeJson(code: string): HighlightToken[] {
  const out: HighlightToken[] = [];
  let i = 0;
  const n = code.length;

  while (i < n) {
    const ch = code[i];

    if (WS_RE.test(ch)) {
      let j = i + 1;
      while (j < n && WS_RE.test(code[j])) j += 1;
      pushToken(out, "plain", code.slice(i, j));
      i = j;
      continue;
    }

    if (ch === '"') {
      const end = skipQuoted(code, i, '"');
      let look = end;
      while (look < n && (code[look] === " " || code[look] === "\t")) look += 1;
      const isKey = code[look] === ":";
      pushToken(out, isKey ? "attr" : "string", code.slice(i, end));
      i = end;
      continue;
    }

    if (DIGIT_RE.test(ch) || (ch === "-" && DIGIT_RE.test(code[i + 1] ?? ""))) {
      const end = readNumber(code, ch === "-" ? i + 1 : i);
      pushToken(out, "number", code.slice(i, end));
      i = end;
      continue;
    }

    if (IDENT_START_RE.test(ch)) {
      let j = i + 1;
      while (j < n && JS_IDENT_PART_RE.test(code[j])) j += 1;
      const word = code.slice(i, j);
      pushToken(out, JS_LITERALS.has(word) ? "boolean" : "plain", word);
      i = j;
      continue;
    }

    pushToken(out, "{}[]:,".includes(ch) ? "punctuation" : "plain", ch);
    i += 1;
  }

  return out;
}

function tokenizeShell(code: string): HighlightToken[] {
  const out: HighlightToken[] = [];
  let i = 0;
  const n = code.length;
  let atCommandStart = true;

  while (i < n) {
    const ch = code[i];

    if (ch === "\n") {
      pushToken(out, "plain", ch);
      atCommandStart = true;
      i += 1;
      continue;
    }

    if (ch === " " || ch === "\t" || ch === "\r") {
      let j = i + 1;
      while (j < n && (code[j] === " " || code[j] === "\t" || code[j] === "\r")) j += 1;
      pushToken(out, "plain", code.slice(i, j));
      i = j;
      continue;
    }

    if (ch === "#") {
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? n : end;
      pushToken(out, "comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const end = skipQuoted(code, i, ch);
      pushToken(out, "string", code.slice(i, end));
      atCommandStart = false;
      i = end;
      continue;
    }

    if (ch === "-" && (code[i + 1] === "-" || /[A-Za-z]/.test(code[i + 1] ?? ""))) {
      let j = i + 1;
      while (j < n && !WS_RE.test(code[j]) && code[j] !== "=") j += 1;
      pushToken(out, "flag", code.slice(i, j));
      atCommandStart = false;
      i = j;
      continue;
    }

    if (ch === "|" || ch === ";" || ch === "&") {
      let j = i + 1;
      while (j < n && (code[j] === "|" || code[j] === "&")) j += 1;
      pushToken(out, "punctuation", code.slice(i, j));
      atCommandStart = true;
      i = j;
      continue;
    }

    let j = i + 1;
    while (j < n && !WS_RE.test(code[j]) && !"#|;&'\"".includes(code[j])) j += 1;
    const word = code.slice(i, j);
    if (atCommandStart) {
      pushToken(out, "command", word);
      atCommandStart = false;
    } else if (/^\d+(\.\d+)?$/.test(word)) {
      pushToken(out, "number", word);
    } else {
      pushToken(out, "plain", word);
    }
    i = j;
  }

  return out;
}

function tokenizeTsx(code: string): HighlightToken[] {
  const out: HighlightToken[] = [];
  let i = 0;
  const n = code.length;

  // Stack of template literal brace depths for `${...}` highlighting
  const templateBraceStack: number[] = [];
  // Track whether we are inside a JSX opening tag header (<Tag attr="val">)
  let inJsxTag = false;
  let expectingTagName = false;
  let jsxBraceDepth = 0;

  const isPrevMeaningfulJsxTrigger = (pos: number): boolean => {
    let k = pos - 1;
    while (k >= 0 && WS_RE.test(code[k])) k -= 1;
    if (k < 0) return true;
    const prev = code[k];
    if ("(=[{,:;?&|!>".includes(prev)) return true;
    if (/[A-Za-z0-9_$]/.test(prev)) {
      let s = k;
      while (s >= 0 && JS_IDENT_PART_RE.test(code[s])) s -= 1;
      const word = code.slice(s + 1, k + 1);
      return word === "return" || word === "else" || word === "case";
    }
    return false;
  };

  while (i < n) {
    const ch = code[i];

    // Inside template literal text after closing `}` of `${...}`
    if (ch === "}" && templateBraceStack.length > 0 && templateBraceStack[templateBraceStack.length - 1] === 0) {
      pushToken(out, "punctuation", "}");
      i += 1;
      let segStart = i;
      while (i < n) {
        if (code[i] === "\\") {
          i += 2;
          continue;
        }
        if (code[i] === "`") {
          pushToken(out, "string", code.slice(segStart, i + 1));
          templateBraceStack.pop();
          i += 1;
          break;
        }
        if (code[i] === "$" && code[i + 1] === "{") {
          pushToken(out, "string", code.slice(segStart, i));
          pushToken(out, "punctuation", "${");
          templateBraceStack[templateBraceStack.length - 1] = 0;
          i += 2;
          break;
        }
        i += 1;
      }
      if (i === n && segStart < n && templateBraceStack.length > 0) {
        pushToken(out, "string", code.slice(segStart, n));
      }
      continue;
    }

    // Track brace nesting inside template `${...}` expressions
    if (templateBraceStack.length > 0 && ch === "{") {
      templateBraceStack[templateBraceStack.length - 1] += 1;
    } else if (templateBraceStack.length > 0 && ch === "}") {
      templateBraceStack[templateBraceStack.length - 1] -= 1;
    }

    if (WS_RE.test(ch)) {
      let j = i + 1;
      while (j < n && WS_RE.test(code[j])) j += 1;
      pushToken(out, "plain", code.slice(i, j));
      i = j;
      continue;
    }

    // Line comment
    if (ch === "/" && code[i + 1] === "/") {
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? n : end;
      pushToken(out, "comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    // Block comment
    if (ch === "/" && code[i + 1] === "*") {
      const end = code.indexOf("*/", i + 2);
      const stop = end === -1 ? n : end + 2;
      pushToken(out, "comment", code.slice(i, stop));
      i = stop;
      continue;
    }

    // Template literal
    if (ch === "`") {
      let segStart = i;
      i += 1;
      while (i < n) {
        if (code[i] === "\\") {
          i += 2;
          continue;
        }
        if (code[i] === "`") {
          pushToken(out, "string", code.slice(segStart, i + 1));
          i += 1;
          segStart = -1;
          break;
        }
        if (code[i] === "$" && code[i + 1] === "{") {
          pushToken(out, "string", code.slice(segStart, i));
          pushToken(out, "punctuation", "${");
          templateBraceStack.push(0);
          i += 2;
          segStart = -1;
          break;
        }
        i += 1;
      }
      if (segStart !== -1 && segStart < n) {
        pushToken(out, "string", code.slice(segStart, n));
      }
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'") {
      const end = skipQuoted(code, i, ch);
      pushToken(out, "string", code.slice(i, end));
      i = end;
      continue;
    }

    // JSX tag start `<Tag` or closing `</Tag`
    if (ch === "<") {
      const next = code[i + 1] ?? "";
      if (next === "/" && IDENT_START_RE.test(code[i + 2] ?? "")) {
        pushToken(out, "punctuation", "</");
        i += 2;
        expectingTagName = true;
        inJsxTag = true;
        continue;
      }
      if (IDENT_START_RE.test(next) && isPrevMeaningfulJsxTrigger(i)) {
        pushToken(out, "punctuation", "<");
        i += 1;
        expectingTagName = true;
        inJsxTag = true;
        continue;
      }
      if (next === ">") {
        pushToken(out, "punctuation", "<>");
        i += 2;
        continue;
      }
    }

    // JSX tag name
    if (expectingTagName && IDENT_START_RE.test(ch)) {
      let j = i + 1;
      while (j < n && (IDENT_PART_RE.test(code[j]) || code[j] === ".")) j += 1;
      pushToken(out, "tag", code.slice(i, j));
      expectingTagName = false;
      i = j;
      continue;
    }

    // Close JSX tag header
    if (inJsxTag && jsxBraceDepth === 0) {
      if (ch === "/" && code[i + 1] === ">") {
        pushToken(out, "punctuation", "/>");
        inJsxTag = false;
        expectingTagName = false;
        i += 2;
        continue;
      }
      if (ch === ">") {
        pushToken(out, "punctuation", ">");
        inJsxTag = false;
        expectingTagName = false;
        i += 1;
        continue;
      }
    }

    // Track `{ ... }` inside JSX tag attributes so inner JS gets normal highlighting
    if (inJsxTag && ch === "{") {
      jsxBraceDepth += 1;
      pushToken(out, "punctuation", "{");
      i += 1;
      continue;
    }
    if (inJsxTag && jsxBraceDepth > 0 && ch === "}") {
      jsxBraceDepth -= 1;
      pushToken(out, "punctuation", "}");
      i += 1;
      continue;
    }

    // Numbers
    if (DIGIT_RE.test(ch)) {
      const end = readNumber(code, i);
      pushToken(out, "number", code.slice(i, end));
      i = end;
      continue;
    }

    // Identifiers, keywords, types, JSX attrs, function calls
    if (IDENT_START_RE.test(ch)) {
      let j = i + 1;
      const partRe = inJsxTag && jsxBraceDepth === 0 ? IDENT_PART_RE : JS_IDENT_PART_RE;
      while (j < n && partRe.test(code[j])) j += 1;
      const word = code.slice(i, j);

      let look = j;
      while (look < n && (code[look] === " " || code[look] === "\t")) look += 1;
      const nextChar = code[look] ?? "";

      if (inJsxTag && jsxBraceDepth === 0) {
        pushToken(out, "attr", word);
      } else if (JS_KEYWORDS.has(word)) {
        pushToken(out, "keyword", word);
      } else if (JS_LITERALS.has(word)) {
        pushToken(out, "boolean", word);
      } else if (nextChar === "(") {
        pushToken(out, "fn", word);
      } else if (TS_BUILTIN_TYPES.has(word) || /^[A-Z][A-Za-z0-9_]*$/.test(word)) {
        pushToken(out, "typeName", word);
      } else {
        pushToken(out, "plain", word);
      }
      i = j;
      continue;
    }

    // Multi-char operators
    const two = code.slice(i, i + 2);
    if (two === "=>" || two === "==" || two === "!=" || two === "<=" || two === ">=" || two === "&&" || two === "||" || two === "??") {
      pushToken(out, "punctuation", two);
      i += 2;
      continue;
    }

    pushToken(out, "{}()[];:,.=<>+-*/%!?&|".includes(ch) ? "punctuation" : "plain", ch);
    i += 1;
  }

  return out;
}

const HIGHLIGHT_CACHE = createLruCache<string, HighlightToken[]>(128);

export function highlightCode(code: string, language?: string): HighlightToken[] {
  const lang = (language ?? "tsx").trim().toLowerCase();
  const key = `${lang}\u0000${code}`;
  return HIGHLIGHT_CACHE.getOrSet(key, () => {
    if (lang === "json") return tokenizeJson(code);
    if (lang === "sh" || lang === "bash" || lang === "shell" || lang === "zsh") {
      return tokenizeShell(code);
    }
    return tokenizeTsx(code);
  });
}
