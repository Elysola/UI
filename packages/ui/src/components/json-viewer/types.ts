export interface JsonViewerProps {
  /** Any JSON-serializable value to inspect. */
  data?: unknown;
  /** Label for the root node. */
  rootName?: string;
  /** Nodes shallower than this depth start expanded. Defaults to 1. */
  initialExpandDepth?: number;
  /** Maximum height before the viewer scrolls (CSS length). */
  maxHeight?: string;
  /** Show a copy button per leaf value. */
  copyable?: boolean;
  class?: string;
}
