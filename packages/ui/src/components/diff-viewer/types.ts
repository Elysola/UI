export type DiffViewerMode = "unified" | "split";

export interface DiffViewerProps {
  /** Original text (before). */
  oldText?: string;
  /** Modified text (after). */
  newText?: string;
  /** Unified single-column or split side-by-side rendering. */
  mode?: DiffViewerMode;
  /** Label for the original side, shown in the header. */
  oldLabel?: string;
  /** Label for the modified side, shown in the header. */
  newLabel?: string;
  /**
   * Context lines kept around each change. Long unchanged runs collapse
   * into expandable-looking gap markers. Set to `-1` to disable collapsing.
   */
  contextLines?: number;
  /** Show old/new line number gutters. */
  showLineNumbers?: boolean;
  /** Wrap long lines instead of horizontal scrolling. */
  wrap?: boolean;
  class?: string;
}
