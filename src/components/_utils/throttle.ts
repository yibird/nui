export interface ThrottleOptions {
  /** Invoke immediately on the leading edge (default `true`). */
  leading?: boolean;
  /** Invoke once after `wait` ms with the latest arguments (default `true`). */
  trailing?: boolean;
}

export interface ThrottledFunction<TArgs extends unknown[]> {
  (...args: TArgs): void;
  /** Cancel any scheduled trailing invocation. */
  cancel: () => void;
  /** Immediately invoke a pending trailing call, if any. */
  flush: () => void;
  /** Whether a trailing invocation is currently scheduled. */
  pending: () => boolean;
}

/**
 * Throttle high-frequency callbacks (e.g., pointer drag, scroll, resize).
 */
export function throttle<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  wait = 16,
  options: ThrottleOptions = {},
): ThrottledFunction<TArgs> {
  const leading = options.leading !== false;
  const trailing = options.trailing !== false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastCallTime = 0;
  let lastArgs: TArgs | undefined;

  const invoke = (args: TArgs) => {
    lastCallTime = Date.now();
    lastArgs = undefined;
    fn(...args);
  };

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const throttled = ((...args: TArgs) => {
    if (wait <= 0) {
      invoke(args);
      return;
    }

    const now = Date.now();
    if (lastCallTime === 0 && !leading) {
      lastCallTime = now;
    }
    const remaining = wait - (now - lastCallTime);

    if (remaining <= 0 || remaining > wait) {
      clearTimer();
      invoke(args);
    } else if (trailing) {
      lastArgs = args;
      if (timer === undefined) {
        timer = setTimeout(() => {
          timer = undefined;
          if (lastArgs !== undefined) {
            invoke(lastArgs);
          }
        }, remaining);
      }
    }
  }) as ThrottledFunction<TArgs>;

  throttled.cancel = () => {
    clearTimer();
    lastCallTime = 0;
    lastArgs = undefined;
  };

  throttled.flush = () => {
    if (timer !== undefined && lastArgs !== undefined) {
      const pendingArgs = lastArgs;
      clearTimer();
      invoke(pendingArgs);
    }
  };

  throttled.pending = () => timer !== undefined;

  return throttled;
}
