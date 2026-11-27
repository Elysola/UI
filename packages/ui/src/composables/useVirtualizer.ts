import {
  type DeepReadonly,
  type Ref,
  computed,
  getCurrentScope,
  isRef,
  onMounted,
  onScopeDispose,
  readonly,
  ref,
  watch,
} from "vue";

export interface VirtualItem {
  /** Row index in the source collection. */
  index: number;
  /** Top offset in pixels within the virtual canvas. */
  start: number;
  /** Measured or estimated height in pixels. */
  size: number;
}

export interface UseVirtualizerOptions {
  /** Scroll container element or a getter resolving to it. */
  element: Ref<HTMLElement | null | undefined> | (() => HTMLElement | null | undefined);
  /** Total number of rows. Reactive getters re-evaluate the layout. */
  count: Ref<number> | number | (() => number);
  /** Estimated row height before measurement. */
  estimateSize: number | ((index: number) => number);
  /** Extra rows rendered above and below the viewport. Default `4`. */
  overscan?: number;
}

export interface UseVirtualizerReturn {
  /** Rows to render, with absolute positioning data. */
  virtualItems: DeepReadonly<Ref<VirtualItem[]>>;
  /** Total height of the virtual canvas in pixels. */
  totalSize: DeepReadonly<Ref<number>>;
  /** Current scroll offset in pixels. */
  scrollOffset: DeepReadonly<Ref<number>>;
  /** Record the measured height of a rendered row. */
  measureItem: (index: number, size: number) => void;
  /** Scroll so the given row becomes visible. */
  scrollToIndex: (index: number, align?: "start" | "center" | "end") => void;
}

interface SizeEntry {
  size: number;
  start: number;
}

function resolveRef<T>(value: Ref<T> | (() => T) | T): T {
  if (typeof value === "function") return (value as () => T)();
  if (value !== null && typeof value === "object" && "value" in (value as object)) {
    return (value as Ref<T>).value;
  }
  return value as T;
}

/**
 * Vertical windowing primitive for large console datasets (logs, tables,
 * trees). Rows start with an estimated height and are remeasured as they
 * render, so mixed-height content stays correct. Listeners are detached
 * automatically when the owning scope is disposed.
 */
export function useVirtualizer(options: UseVirtualizerOptions): UseVirtualizerReturn {
  const { element, count, estimateSize, overscan = 4 } = options;

  const scrollOffset = ref(0);
  const viewportHeight = ref(0);
  /** Measured per-row heights; missing entries fall back to the estimate. */
  const measured = new Map<number, number>();
  /** Bumped when measurements change so layout-dependent computeds rerun. */
  const measurementVersion = ref(0);

  const estimateFor = (index: number): number =>
    typeof estimateSize === "function" ? estimateSize(index) : estimateSize;

  const sizeOf = (index: number): number => measured.get(index) ?? estimateFor(index);

  const layout = computed<SizeEntry[]>(() => {
    measurementVersion.value;
    const total = Number(resolveRef(count)) || 0;
    const entries: SizeEntry[] = new Array<SizeEntry>(total);
    let start = 0;
    for (let index = 0; index < total; index += 1) {
      const size = sizeOf(index);
      entries[index] = { size, start };
      start += size;
    }
    return entries;
  });

  const totalSize = computed(() => {
    const entries = layout.value;
    if (entries.length === 0) return 0;
    const last = entries[entries.length - 1];
    return last.start + last.size;
  });

  /** Binary search for the first row whose bottom edge passes `offset`. */
  const findStartIndex = (offset: number): number => {
    const entries = layout.value;
    let low = 0;
    let high = entries.length - 1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      const entry = entries[mid];
      if (entry.start + entry.size <= offset) low = mid + 1;
      else high = mid - 1;
    }
    return Math.min(low, Math.max(entries.length - 1, 0));
  };

  const virtualItems = computed<VirtualItem[]>(() => {
    const entries = layout.value;
    if (entries.length === 0) return [];
    const startIndex = Math.max(0, findStartIndex(scrollOffset.value) - overscan);
    const end = scrollOffset.value + viewportHeight.value;
    const items: VirtualItem[] = [];
    for (let index = startIndex; index < entries.length; index += 1) {
      const entry = entries[index];
      if (entry.start > end && items.length > overscan) break;
      items.push({ index, start: entry.start, size: entry.size });
    }
    return items;
  });

  const measureItem = (index: number, size: number) => {
    if (!Number.isFinite(size) || size <= 0) return;
    if (measured.get(index) === size) return;
    measured.set(index, size);
    measurementVersion.value += 1;
  };

  const scrollToIndex = (index: number, align: "start" | "center" | "end" = "start") => {
    const container = typeof element === "function" ? element() : element.value;
    const entries = layout.value;
    const entry = entries[index];
    if (!container || !entry) return;
    let target = entry.start;
    if (align === "center") target = entry.start - (viewportHeight.value - entry.size) / 2;
    if (align === "end") target = entry.start - viewportHeight.value + entry.size;
    container.scrollTop = Math.max(0, target);
  };

  let cleanup: (() => void) | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let observedElement: HTMLElement | null | undefined;

  const attach = () => {
    const container = typeof element === "function" ? element() : element.value;
    if (!container || container === observedElement) return;
    cleanup?.();
    observedElement = container;

    const onScroll = () => {
      scrollOffset.value = container.scrollTop;
    };
    container.addEventListener("scroll", onScroll, { passive: true });
    viewportHeight.value = container.clientHeight;

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver((observerEntries) => {
        const box = observerEntries[0];
        if (box) viewportHeight.value = box.contentRect.height;
      });
      resizeObserver.observe(container);
    }

    cleanup = () => {
      container.removeEventListener("scroll", onScroll);
      resizeObserver?.disconnect();
      resizeObserver = undefined;
    };
    scrollOffset.value = container.scrollTop;
  };

  // The container ref resolves after mount, so observe it reactively when
  // possible; getter-based usage attaches on mount instead.
  if (getCurrentScope()) {
    if (isRef(element)) {
      watch(element, () => attach(), { flush: "post", immediate: true });
    } else {
      onMounted(attach);
    }
    onScopeDispose(() => cleanup?.());
  }

  return {
    virtualItems: readonly(virtualItems),
    totalSize: readonly(totalSize),
    scrollOffset: readonly(scrollOffset),
    measureItem,
    scrollToIndex,
  };
}
