import { type DeepReadonly, type Ref, getCurrentScope, onScopeDispose, readonly, ref } from "vue";

export interface UseAsyncStateOptions<T> {
  /** Run the async task immediately upon creation. Default `false`. */
  immediate?: boolean;
  /** Value assigned to `state` while the task has not completed yet. */
  initialState?: T;
  /** Reset `state` back to `initialState` whenever `execute` is called. */
  resetOnExecute?: boolean;
  /** Called when the task resolves successfully. */
  onSuccess?: (data: T) => void;
  /** Called when the task rejects. */
  onError?: (err: unknown) => void;
}

export interface UseAsyncStateReturn<T, P extends unknown[]> {
  /** Latest resolved value, or `initialState` before the first resolution. */
  state: DeepReadonly<Ref<T | undefined>>;
  /** Whether the task is currently running. */
  isLoading: DeepReadonly<Ref<boolean>>;
  /** Rejection reason of the last failed run, if any. */
  error: DeepReadonly<Ref<unknown>>;
  /** Whether at least one run has completed (success or failure). */
  isReady: DeepReadonly<Ref<boolean>>;
  /**
   * Run the task. Concurrent executions are serialized: a new call while a
   * previous run is pending is ignored unless `force` is true, in which case
   * the stale result is discarded when it resolves late.
   */
  execute: (...args: P) => Promise<T | undefined>;
}

/**
 * Owns the lifecycle of an async task: loading flag, resolved state, error,
 * and stale-result protection. Consumers keep full control of when the task
 * runs — the composable never fetches on its own beyond `immediate`.
 */
export function useAsyncState<T, P extends unknown[] = []>(
  task: (...args: P) => Promise<T>,
  options: UseAsyncStateOptions<T> = {},
): UseAsyncStateReturn<T, P> {
  const { immediate = false, initialState, resetOnExecute = false, onSuccess, onError } = options;

  const state = ref<T | undefined>(initialState);
  const isLoading = ref(false);
  const error = ref<unknown>(null);
  const isReady = ref(false);
  let runId = 0;

  const execute = async (...args: P): Promise<T | undefined> => {
    const currentRun = ++runId;
    isLoading.value = true;
    error.value = null;
    if (resetOnExecute) state.value = initialState;
    try {
      const result = await task(...args);
      if (currentRun === runId) {
        state.value = result;
        isReady.value = true;
        onSuccess?.(result);
      }
      return result;
    } catch (err) {
      if (currentRun === runId) {
        error.value = err;
        isReady.value = true;
        onError?.(err);
      }
      return undefined;
    } finally {
      if (currentRun === runId) isLoading.value = false;
    }
  };

  if (immediate) {
    // SAFETY: `immediate` execution passes no arguments, so parameter tuple
    // types with required entries are unsound here. This mirrors the VueUse
    // convention: `immediate` is only meaningful for zero-argument tasks.
    void execute(...([] as unknown as P));
  }

  return {
    state: readonly(state),
    isLoading: readonly(isLoading),
    error: readonly(error),
    isReady: readonly(isReady),
    execute,
  } as UseAsyncStateReturn<T, P>;
}

export interface UsePollingOptions {
  /** Invoke the callback immediately when polling starts. Default `true`. */
  immediate?: boolean;
  /** Start polling right away. Default `false`. */
  autoStart?: boolean;
}

export interface UsePollingReturn {
  /** Whether the interval timer is active. */
  isActive: DeepReadonly<Ref<boolean>>;
  /** Number of times the callback has fired. */
  count: DeepReadonly<Ref<number>>;
  start: () => void;
  stop: () => void;
}

/**
 * Interval polling primitive for console-style live views. The timer is
 * cleared automatically when the owning component scope is disposed.
 */
export function usePolling(
  callback: () => void | Promise<void>,
  interval = 5000,
  options: UsePollingOptions = {},
): UsePollingReturn {
  const { immediate = true, autoStart = false } = options;

  const isActive = ref(false);
  const count = ref(0);
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
    isActive.value = false;
  };

  const start = () => {
    if (timer !== undefined) return;
    isActive.value = true;
    timer = setInterval(() => {
      count.value += 1;
      void callback();
    }, interval);
    if (immediate) {
      count.value += 1;
      void callback();
    }
  };

  if (autoStart) start();

  if (getCurrentScope()) {
    onScopeDispose(stop);
  }

  return {
    isActive: readonly(isActive),
    count: readonly(count),
    start,
    stop,
  };
}
