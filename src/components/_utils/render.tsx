import { Text } from "nsh";
import type { JSX, StyleProp, TextStyle } from "nsh";
import { isArray, isFunc, isNullish, isNumber, isString } from "./is";

export type NuiNode = JSX.Element;

export function isNil(value: unknown): value is null | undefined {
  return isNullish(value);
}

export function isEmptyNode(node: unknown): boolean {
  return isNullish(node) || node === false || node === "";
}

export function toArray<T>(value: T | T[] | undefined | null): T[] {
  if (isNullish(value)) return [];
  return isArray(value) ? (value as T[]) : [value];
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
  if (isNullish(node) || node === false || node === true) {
    return null;
  }
  if (isString(node) || isNumber(node)) {
    return (
      <Text class={textClass} style={textStyle}>
        {String(node)}
      </Text>
    );
  }
  if (isFunc(node)) {
    return () => renderNode((node as () => JSX.Element)(), textStyle, textClass);
  }
  if (isArray(node)) {
    return node.map((child) => renderNode(child, textStyle, textClass));
  }
  return node;
}

/** Extract plain text string if node is primitive, else empty string. */
export function nodeToText(node: unknown): string {
  if (isString(node) || isNumber(node)) return String(node);
  return "";
}

let uidCounter = 0;
export function genUid(prefix = "nui"): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}
