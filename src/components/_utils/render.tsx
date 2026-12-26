import { Text } from "nsh";
import type { JSX, StyleProp, TextStyle } from "nsh";

export type NuiNode = JSX.Element;

export function isNil(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

export function isEmptyNode(node: unknown): boolean {
  return node === null || node === undefined || node === false || node === "";
}

export function toArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

/**
 * Safely renders any value inside a `<View>`, wrapping raw strings/numbers
 * inside `<Text>` as required by NSH's native view tree.
 */
export function renderNode(
  node: JSX.Element | undefined,
  textStyle?: StyleProp<TextStyle>,
  textClass?: string,
): JSX.Element {
  if (node === null || node === undefined || node === false || node === true) {
    return null;
  }
  if (typeof node === "string" || typeof node === "number") {
    return (
      <Text class={textClass} style={textStyle}>
        {String(node)}
      </Text>
    );
  }
  if (typeof node === "function") {
    return () => renderNode((node as () => JSX.Element)(), textStyle, textClass);
  }
  if (Array.isArray(node)) {
    return node.map((child) => renderNode(child, textStyle, textClass));
  }
  return node;
}

/** Extract plain text string if node is primitive, else empty string. */
export function nodeToText(node: unknown): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  return "";
}

let uidCounter = 0;
export function genUid(prefix = "nui"): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}
