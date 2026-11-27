import { describe, expect, it } from "vitest";
import { useVirtualizer } from "./useVirtualizer";

describe("useVirtualizer layout math", () => {
  it("computes total size from uniform estimates", () => {
    const { totalSize } = useVirtualizer({
      element: () => null,
      count: 100,
      estimateSize: 20,
    });
    expect(totalSize.value).toBe(2000);
  });

  it("returns no rows for an empty collection", () => {
    const { virtualItems, totalSize } = useVirtualizer({
      element: () => null,
      count: 0,
      estimateSize: 20,
    });
    expect(virtualItems.value).toEqual([]);
    expect(totalSize.value).toBe(0);
  });

  it("offsets rows sequentially with overscan coverage", () => {
    const { virtualItems } = useVirtualizer({
      element: () => null,
      count: 1000,
      estimateSize: 30,
      overscan: 2,
    });
    const items = virtualItems.value;
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].index).toBe(0);
    expect(items[0].start).toBe(0);
    for (const item of items) {
      expect(item.start).toBe(item.index * 30);
      expect(item.size).toBe(30);
    }
  });

  it("measureItem reflows subsequent rows", () => {
    const { totalSize, virtualItems, measureItem } = useVirtualizer({
      element: () => null,
      count: 10,
      estimateSize: 20,
      overscan: 2,
    });
    expect(totalSize.value).toBe(200);

    measureItem(0, 80);
    expect(totalSize.value).toBe(260);
    const items = virtualItems.value;
    const row1 = items.find((item) => item.index === 1);
    expect(row1?.start).toBe(80);
  });

  it("ignores invalid measurements", () => {
    const { totalSize, measureItem } = useVirtualizer({
      element: () => null,
      count: 5,
      estimateSize: 20,
    });
    measureItem(0, 0);
    measureItem(0, -10);
    measureItem(0, Number.NaN);
    expect(totalSize.value).toBe(100);
  });

  it("re-measuring the same size is a no-op", () => {
    const { measureItem, totalSize } = useVirtualizer({
      element: () => null,
      count: 5,
      estimateSize: 20,
    });
    measureItem(2, 44);
    expect(totalSize.value).toBe(124);
    measureItem(2, 44);
    expect(totalSize.value).toBe(124);
  });

  it("supports a per-index size estimator", () => {
    const { totalSize } = useVirtualizer({
      element: () => null,
      count: 4,
      estimateSize: (index) => (index === 0 ? 50 : 10),
    });
    expect(totalSize.value).toBe(80);
  });
});
