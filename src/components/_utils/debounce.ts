export interface DebounceOptions {
  /** Invoke immediately on the leading edge (default `false`). */
  leading?: boolean;
  /** Invoke after `wait` ms of inactivity (default `true`). */
  trailing?: boolean;
  /** Force invocation at least every `maxWait` ms while calls keep arriving. */
  maxWait?: number;
}

export interface DebouncedFunction<TArgs extends unknown[]> {
  (...args: TArgs): void;
  /** Cancel any scheduled invocation. */
  cancel: () => void;
  /** Immediately invoke a pending call, if any. */
  flush: () => void;
  /** Whether an invocation is currently scheduled. */
  pending: () => boolean;
}

/**
 * Debounce bursty callbacks (e.g., search input, layout recalculation).
 */
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  wait = 200,
  options: DebounceOptions = {},
): DebouncedFunction<TArgs> {
  const leading = Boolean(options.leading);
  const trailing = options.trailing !== false;
  const maxWait =
    options.maxWait !== undefined && options.maxWait >= 0
      ? Math.max(options.maxWait, wait)
      : undefined;

  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastInvokeTime = 0;
  let lastArgs: TArgs | undefined;
  let hasInvokedLeading = false;

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const invoke = (args: TArgs) => {
    lastInvokeTime = Date.now();
    lastArgs = undefined;
    fn(...args);
  };

  const schedule = (delay: number) => {
    clearTimer();
    timer = setTimeout(() => {
      timer = undefined;
      hasInvokedLeading = false;
      if (trailing && lastArgs !== undefined) {
        invoke(lastArgs);
      } else {
        lastArgs = undefined;
      }
    }, delay);
  };

  const debounced = ((...args: TArgs) => {
    if (wait <= 0) {
      clearTimer();
      invoke(args);
      return;
    }

    const now = Date.now();
    const isFirstInBurst = timer === undefined;

    if (leading && isFirstInBurst && !hasInvokedLeading) {
      hasInvokedLeading = true;
      lastArgs = undefined;
      invoke(args);
      schedule(wait);
      return;
    }

    lastArgs = args;

    if (maxWait !== undefined) {
      if (lastInvokeTime === 0) lastInvokeTime = now;
      const elapsed = now - lastInvokeTime;
      if (elapsed >= maxWait) {
        clearTimer();
        invoke(args);
        schedule(wait);
        return;
      }
      schedule(Math.min(wait, maxWait - elapsed));
      return;
    }

    schedule(wait);
  }) as DebouncedFunction<TArgs>;

  debounced.cancel = () => {
    clearTimer();
    lastInvokeTime = 0;
    lastArgs = undefined;
    hasInvokedLeading = false;
  };

  debounced.flush = () => {
    if (timer !== undefined && lastArgs !== undefined) {
      const pendingArgs = lastArgs;
      clearTimer();
      hasInvokedLeading = false;
      invoke(pendingArgs);
    } else if (timer !== undefined) {
      clearTimer();
      hasInvokedLeading = false;
    }
  };

  debounced.pending = () => timer !== undefined;

  return debounced;
}
