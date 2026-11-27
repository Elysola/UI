import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAsyncState, usePolling } from "./useAsyncState";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("useAsyncState", () => {
  it("tracks loading, state, and readiness across a successful run", async () => {
    const d = deferred<string>();
    const { state, isLoading, isReady, error, execute } = useAsyncState(() => d.promise, {
      initialState: "initial",
    });

    expect(isReady.value).toBe(false);
    const running = execute();
    expect(isLoading.value).toBe(true);

    d.resolve("done");
    await running;
    expect(state.value).toBe("done");
    expect(isLoading.value).toBe(false);
    expect(isReady.value).toBe(true);
    expect(error.value).toBeNull();
  });

  it("captures rejections in error and invokes onError", async () => {
    const failure = new Error("boom");
    const onError = vi.fn();
    const { error, isLoading, execute } = useAsyncState(() => Promise.reject(failure), { onError });

    const result = await execute();
    expect(result).toBeUndefined();
    expect(error.value).toBe(failure);
    expect(isLoading.value).toBe(false);
    expect(onError).toHaveBeenCalledWith(failure);
  });

  it("passes arguments through to the task", async () => {
    const task = vi.fn(async (a: number, b: number) => a + b);
    const { state, execute } = useAsyncState(task);
    await execute(2, 3);
    expect(task).toHaveBeenCalledWith(2, 3);
    expect(state.value).toBe(5);
  });

  it("discards stale results when a newer run is in flight", async () => {
    const first = deferred<string>();
    const second = deferred<string>();
    let call = 0;
    const { state, execute } = useAsyncState(() => {
      call += 1;
      return call === 1 ? first.promise : second.promise;
    });

    const run1 = execute();
    const run2 = execute();

    first.resolve("stale");
    await run1;
    expect(state.value).toBeUndefined();

    second.resolve("fresh");
    await run2;
    expect(state.value).toBe("fresh");
  });

  it("resets state on execute when resetOnExecute is set", async () => {
    const d = deferred<string>();
    const { state, execute } = useAsyncState(() => d.promise, {
      initialState: "init",
      resetOnExecute: true,
    });

    const running = execute();
    expect(state.value).toBe("init");
    d.resolve("done");
    await running;
    expect(state.value).toBe("done");
  });

  it("runs immediately when immediate is true", async () => {
    const task = vi.fn(async () => "auto");
    const { state } = useAsyncState(task, { immediate: true });
    await vi.waitFor(() => {
      expect(state.value).toBe("auto");
    });
    expect(task).toHaveBeenCalledTimes(1);
  });
});

describe("usePolling", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("fires immediately on start and then on the interval", () => {
    const callback = vi.fn();
    const { start, count, isActive } = usePolling(callback, 1000);

    expect(isActive.value).toBe(false);
    start();
    expect(isActive.value).toBe(true);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(count.value).toBe(1);

    vi.advanceTimersByTime(3000);
    expect(callback).toHaveBeenCalledTimes(4);
  });

  it("stop halts the timer", () => {
    const callback = vi.fn();
    const { start, stop, isActive } = usePolling(callback, 1000);

    start();
    stop();
    expect(isActive.value).toBe(false);
    const calls = callback.mock.calls.length;
    vi.advanceTimersByTime(5000);
    expect(callback).toHaveBeenCalledTimes(calls);
  });

  it("autoStart begins polling right away", () => {
    const callback = vi.fn();
    const { isActive } = usePolling(callback, 1000, { autoStart: true, immediate: false });
    expect(isActive.value).toBe(true);
    expect(callback).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("start is idempotent while active", () => {
    const callback = vi.fn();
    const { start } = usePolling(callback, 1000, { immediate: false });
    start();
    start();
    vi.advanceTimersByTime(1000);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
