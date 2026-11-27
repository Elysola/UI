import { describe, expect, it } from "vitest";
import { useStreaming } from "./useStreaming";

describe("useStreaming", () => {
  it("appends single entries and batches", () => {
    const stream = useStreaming<string>();
    stream.append("one");
    stream.append(["two", "three"]);
    expect(stream.entries.value).toEqual(["one", "two", "three"]);
    expect(stream.totalReceived.value).toBe(3);
  });

  it("buffers entries while paused and flushes on resume", () => {
    const stream = useStreaming<string>();
    stream.append("live");
    stream.pause();
    stream.append(["buffered-1", "buffered-2"]);
    expect(stream.entries.value).toEqual(["live"]);
    expect(stream.pendingCount.value).toBe(2);
    stream.resume();
    expect(stream.entries.value).toEqual(["live", "buffered-1", "buffered-2"]);
    expect(stream.pendingCount.value).toBe(0);
  });

  it("starts paused when initiallyPaused is set", () => {
    const stream = useStreaming<string>({ initiallyPaused: true });
    stream.append("held");
    expect(stream.entries.value).toEqual([]);
    expect(stream.pendingCount.value).toBe(1);
  });

  it("togglePause switches between buffering and flushing", () => {
    const stream = useStreaming<string>();
    stream.togglePause();
    expect(stream.paused.value).toBe(true);
    stream.append("x");
    stream.togglePause();
    expect(stream.paused.value).toBe(false);
    expect(stream.entries.value).toEqual(["x"]);
  });

  it("caps visible entries at maxEntries and drops the oldest", () => {
    const stream = useStreaming<number>({ maxEntries: 3 });
    stream.append([1, 2, 3, 4, 5]);
    expect(stream.entries.value).toEqual([3, 4, 5]);
    expect(stream.totalReceived.value).toBe(5);
  });

  it("clear empties visible entries, buffer, and the counter", () => {
    const stream = useStreaming<string>();
    stream.append("a");
    stream.pause();
    stream.append("b");
    stream.clear();
    expect(stream.entries.value).toEqual([]);
    expect(stream.pendingCount.value).toBe(0);
    expect(stream.totalReceived.value).toBe(0);
  });

  it("keeps buffering additional entries until resume", () => {
    const stream = useStreaming<string>();
    stream.pause();
    stream.append("first");
    stream.append("second");
    expect(stream.pendingCount.value).toBe(2);
    stream.resume();
    stream.append("after-resume");
    expect(stream.entries.value).toEqual(["first", "second", "after-resume"]);
  });
});
