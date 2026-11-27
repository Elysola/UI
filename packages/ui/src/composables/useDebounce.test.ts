import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebounce, useThrottle } from "./useDebounce";

describe("useDebounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("collapses rapid calls into a single trailing invocation", () => {
    const fn = vi.fn<(value: string) => void>();
    const debounced = useDebounce(fn, 100);

    debounced("a");
    debounced("ab");
    debounced("abc");
    expect(fn).not.toHaveBeenCalled();
    expect(debounced.pending).toBe(true);

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith("abc");
    expect(debounced.pending).toBe(false);
  });

  it("flush invokes the pending call immediately", () => {
    const fn = vi.fn<(value: string) => void>();
    const debounced = useDebounce(fn, 100);

    debounced("x");
    debounced.flush();
    expect(fn).toHaveBeenCalledWith("x");
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("cancel drops the pending call", () => {
    const fn = vi.fn<(value: string) => void>();
    const debounced = useDebounce(fn, 100);

    debounced("x");
    debounced.cancel();
    expect(debounced.pending).toBe(false);
    vi.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();
  });

  it("restarts the window on each call", () => {
    const fn = vi.fn<() => void>();
    const debounced = useDebounce(fn, 100);

    debounced();
    vi.advanceTimersByTime(90);
    debounced();
    vi.advanceTimersByTime(90);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(10);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("useThrottle", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("invokes immediately on the leading edge", () => {
    const fn = vi.fn<(value: number) => void>();
    const throttled = useThrottle(fn, 100);

    throttled(1);
    expect(fn).toHaveBeenCalledWith(1);
  });

  it("suppresses calls inside the interval and delivers a trailing call", () => {
    const fn = vi.fn<(value: number) => void>();
    const throttled = useThrottle(fn, 100);

    throttled(1);
    throttled(2);
    throttled(3);
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith(3);
  });

  it("trailing call restarts the throttle window", () => {
    const fn = vi.fn<(value: number) => void>();
    const throttled = useThrottle(fn, 100);

    throttled(1);
    throttled(2);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);

    throttled(4);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenLastCalledWith(4);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("cancel drops the trailing call", () => {
    const fn = vi.fn<(value: number) => void>();
    const throttled = useThrottle(fn, 100);

    throttled(1);
    throttled(2);
    throttled.cancel();
    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
