export interface VirtualScrollProps<T> {
  /** Source rows. Only the visible window is rendered. */
  items?: T[];
  /** Estimated row height in pixels before measurement. */
  estimateSize?: number;
  /** Extra rows rendered above and below the viewport. */
  overscan?: number;
  /** Derive a stable key for a row; defaults to its index. */
  itemKey?: (item: T) => string | number | undefined | null;
  /** Fixed container height (CSS length). Takes precedence over maxHeight. */
  height?: string;
  /** Maximum container height (CSS length). */
  maxHeight?: string;
  /** Text shown when `items` is empty. */
  emptyText?: string;
  class?: string;
}
