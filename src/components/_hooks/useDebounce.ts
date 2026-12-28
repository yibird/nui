import { cleanup } from "nsh";
import { debounce, type DebouncedFunction, type DebounceOptions } from "../_utils/debounce";

/**
 * Create a debounced callback that cancels any pending call on unmount.
 */
export function useDebounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  wait = 200,
  options?: DebounceOptions,
): DebouncedFunction<TArgs> {
  const debounced = debounce(fn, wait, options);
  cleanup(() => debounced.cancel());
  return debounced;
}
