import { computed, ref, type ComputedRef, type DeepReadonly, type Ref } from "vue";

export interface UseStreamingOptions {
  /**
   * Maximum visible entries. Older entries are dropped once the cap is
   * exceeded, which keeps long-running streams memory-bounded.
   * Defaults to unbounded.
   */
  maxEntries?: number;
  /** Start in paused state; incoming entries buffer until resume. */
  initiallyPaused?: boolean;
}

export interface UseStreamingReturn<T> {
  /**
   * Visible entries, newest at the end. The ref is read-only (assignments
   * are rejected), while array contents stay mutable so the stream can
   * push as entries arrive.
   */
  entries: Readonly<Ref<T[]>>;
  /** Append one entry or a batch. Buffers while paused. */
  append: (input: T | T[]) => void;
  /** Drop all visible entries and pending buffer. */
  clear: () => void;
  /** Whether the stream is currently paused. */
  paused: DeepReadonly<Ref<boolean>>;
  pause: () => void;
  /** Resume and flush buffered entries into the visible list. */
  resume: () => void;
  togglePause: () => void;
  /** Entries buffered while paused, not yet visible. */
  pendingCount: ComputedRef<number>;
  /** Total entries accepted since creation or the last `clear`. */
  totalReceived: ComputedRef<number>;
}

/**
 * Append-only stream state for live data such as logs and events.
 * Consumers own the data source (WebSocket, SSE, polling); this composable
 * owns pause buffering and bounded retention so the UI stays consistent.
 */
export function useStreaming<T>(options: UseStreamingOptions = {}): UseStreamingReturn<T> {
  const { maxEntries = Number.POSITIVE_INFINITY, initiallyPaused = false } = options;

  const visible = ref<T[]>([]) as Ref<T[]>;
  const buffer = ref<T[]>([]) as Ref<T[]>;
  const isPaused = ref(initiallyPaused);
  const received = ref(0);

  function pushVisible(items: T[]) {
    visible.value.push(...items);
    const overflow = visible.value.length - maxEntries;
    if (overflow > 0) {
      visible.value.splice(0, overflow);
    }
  }

  function append(input: T | T[]) {
    const items = Array.isArray(input) ? input : [input];
    if (items.length === 0) return;
    received.value += items.length;
    if (isPaused.value) {
      buffer.value.push(...items);
    } else {
      pushVisible(items);
    }
  }

  function clear() {
    visible.value = [];
    buffer.value = [];
    received.value = 0;
  }

  function pause() {
    isPaused.value = true;
  }

  function resume() {
    if (!isPaused.value) return;
    isPaused.value = false;
    if (buffer.value.length > 0) {
      pushVisible(buffer.value);
      buffer.value = [];
    }
  }

  function togglePause() {
    if (isPaused.value) resume();
    else pause();
  }

  return {
    entries: visible as Readonly<Ref<T[]>>,
    append,
    clear,
    paused: isPaused as DeepReadonly<Ref<boolean>>,
    pause,
    resume,
    togglePause,
    pendingCount: computed(() => buffer.value.length),
    totalReceived: computed(() => received.value),
  };
}
