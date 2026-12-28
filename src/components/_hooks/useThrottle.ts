import { cleanup } from "nsh";
import { throttle, type ThrottledFunction, type ThrottleOptions } from "../_utils/throttle";

/**
 * Create a throttled callback that cancels any pending trailing call on unmount.
 */
export function useThrottle<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  wait = 16,
  options?: ThrottleOptions,
): ThrottledFunction<TArgs> {
  const throttled = throttle(fn, wait, options);
  cleanup(() => throttled.cancel());
  return throttled;
}
