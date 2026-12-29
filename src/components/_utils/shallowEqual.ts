/**
 * Shallow equality check for primitives, arrays, and plain objects.
 * Suitable for NSH `computed(fn, { equals: shallowEqual })` and `signal(v, { equals: shallowEqual })`.
 */
export function shallowEqual<T>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) {
    return false;
  }

  const aIsArray = Array.isArray(a);
  const bIsArray = Array.isArray(b);
  if (aIsArray !== bIsArray) return false;

  if (aIsArray && bIsArray) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) {
      if (!Object.is(a[i], b[i])) return false;
    }
    return true;
  }

  const aRec = a as Record<string, unknown>;
  const bRec = b as Record<string, unknown>;
  const aKeys = Object.keys(aRec);
  const bKeys = Object.keys(bRec);
  if (aKeys.length !== bKeys.length) return false;

  for (let i = 0; i < aKeys.length; i += 1) {
    const k = aKeys[i]!;
    if (!Object.prototype.hasOwnProperty.call(bRec, k)) return false;
    if (!Object.is(aRec[k], bRec[k])) return false;
  }
  return true;
}
