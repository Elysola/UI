import { getCurrentScope, onScopeDispose } from "vue";

export interface DebouncedFn<T extends (...args: never[]) => void> {
  (...args: Parameters<T>): void;
  /** Invoke the pending call immediately, if any. */
  flush: () => void;
  /** Drop the pending call without invoking it. */
  cancel: () => void;
  /** Whether a call is currently pending. */
  readonly pending: boolean;
}

/**
 * Wrap a function so rapid consecutive invocations collapse into a single
 * trailing call after `delay` milliseconds of silence.
 *
 * Pending timers are cancelled when the owning component scope is disposed.
 */
export function useDebounce<T extends (...args: never[]) => void>(
  fn: T,
  delay = 200,
): DebouncedFn<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pendingArgs: Parameters<T> | undefined;

  const cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    pendingArgs = undefined;
  };

  const flush = () => {
    if (timer === undefined || pendingArgs === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    const args = pendingArgs;
    pendingArgs = undefined;
    fn(...args);
  };

  const debounced = ((...args: Parameters<T>) => {
    pendingArgs = args;
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      const invokeArgs = pendingArgs;
      pendingArgs = undefined;
      if (invokeArgs) fn(...invokeArgs);
    }, delay);
  }) as DebouncedFn<T>;

  Object.defineProperty(debounced, "pending", {
    get: () => timer !== undefined,
  });
  debounced.flush = flush;
  debounced.cancel = cancel;

  if (getCurrentScope()) {
    onScopeDispose(cancel);
  }

  return debounced;
}

/**
 * Wrap a function so it runs at most once per `interval` milliseconds
 * (leading edge) with one trailing call carrying the latest arguments.
 */
export function useThrottle<T extends (...args: never[]) => void>(
  fn: T,
  interval = 200,
): DebouncedFn<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let trailingArgs: Parameters<T> | undefined;

  const cancel = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    trailingArgs = undefined;
  };

  const flush = () => {
    if (trailingArgs === undefined) return;
    const args = trailingArgs;
    trailingArgs = undefined;
    fn(...args);
  };

  const throttled = ((...args: Parameters<T>) => {
    if (timer === undefined) {
      fn(...args);
      timer = setTimeout(() => {
        timer = undefined;
        if (trailingArgs) {
          const trailing = trailingArgs;
          trailingArgs = undefined;
          throttled(...trailing);
        }
      }, interval);
      return;
    }
    trailingArgs = args;
  }) as DebouncedFn<T>;

  Object.defineProperty(throttled, "pending", {
    get: () => trailingArgs !== undefined,
  });
  throttled.flush = flush;
  throttled.cancel = cancel;

  if (getCurrentScope()) {
    onScopeDispose(cancel);
  }

  return throttled;
}
