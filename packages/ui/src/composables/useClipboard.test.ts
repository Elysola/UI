// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useClipboard } from "./useClipboard";

describe("useClipboard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("copies text through a custom writer and toggles feedback state", async () => {
    const writer = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    const { copied, error, copy } = useClipboard({ writeText: writer });

    const result = await copy("hello");
    expect(result).toBe(true);
    expect(writer).toHaveBeenCalledWith("hello");
    expect(copied.value).toBe(true);
    expect(error.value).toBeNull();

    vi.advanceTimersByTime(2000);
    expect(copied.value).toBe(false);
  });

  it("respects a custom copied duration", async () => {
    const writer = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    const { copied, copy } = useClipboard({ writeText: writer, copiedDuration: 500 });

    await copy("x");
    vi.advanceTimersByTime(499);
    expect(copied.value).toBe(true);
    vi.advanceTimersByTime(1);
    expect(copied.value).toBe(false);
  });

  it("captures write failures in error and returns false", async () => {
    const failure = new Error("denied");
    const writer = vi.fn<(text: string) => Promise<void>>().mockRejectedValue(failure);
    const { copied, error, copy } = useClipboard({ writeText: writer });

    const result = await copy("x");
    expect(result).toBe(false);
    expect(copied.value).toBe(false);
    expect(error.value).toBe(failure);
  });

  it("skips empty strings without invoking the writer", async () => {
    const writer = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    const { copy } = useClipboard({ writeText: writer });
    expect(await copy("")).toBe(false);
    expect(writer).not.toHaveBeenCalled();
  });

  it("reset clears the feedback state immediately", async () => {
    const writer = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    const { copied, copy, reset } = useClipboard({ writeText: writer });
    await copy("x");
    expect(copied.value).toBe(true);
    reset();
    expect(copied.value).toBe(false);
  });

  it("uses navigator.clipboard when no custom writer is given", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const { copy, copied } = useClipboard();
    expect(await copy("cmd")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("cmd");
    expect(copied.value).toBe(true);
  });
});
