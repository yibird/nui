import { signal } from "nsh";
import { isFunc } from "../_utils/is";

/**
 * Controlled / uncontrolled state helper for NSH run-once components.
 * Always pass reactive getters `() => props.value` and `() => props.defaultValue`.
 */
export function useMergedState<T>(
  defaultStateValue: T | (() => T),
  options?: {
    value?: () => T | undefined;
    defaultValue?: () => T | undefined;
    postState?: (value: T) => T;
    onChange?: (value: T, prevValue: T) => void;
  },
): [() => T, (next: T | ((prev: T) => T)) => void] {
  const initVal = (() => {
    const controlled = options?.value?.();
    if (controlled !== undefined) return controlled;
    const def = options?.defaultValue?.();
    if (def !== undefined) return def;
    return isFunc(defaultStateValue)
      ? (defaultStateValue as () => T)()
      : defaultStateValue;
  })();

  const inner = signal<T>(initVal);

  const getter = (): T => {
    const controlled = options?.value?.();
    const raw = controlled !== undefined ? controlled : inner();
    return options?.postState ? options.postState(raw) : raw;
  };

  const setter = (next: T | ((prev: T) => T)): void => {
    const prev = getter();
    const resolved =
      isFunc(next) ? (next as (prev: T) => T)(prev) : next;
    if (options?.value?.() === undefined) {
      inner.set(resolved);
    }
    if (resolved !== prev) {
      options?.onChange?.(resolved, prev);
    }
  };

  return [getter, setter];
}
