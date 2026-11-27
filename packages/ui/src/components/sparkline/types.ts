export type SparklineTone = "auto" | "primary" | "success" | "warning" | "destructive" | "muted";

export interface SparklineProps {
  /** Numeric series, oldest first. */
  data?: number[];
  /** SVG viewport width in pixels. */
  width?: number;
  /** SVG viewport height in pixels. */
  height?: number;
  /** Stroke width of the line in pixels. */
  strokeWidth?: number;
  /** Smooth the line with quadratic curves. */
  smooth?: boolean;
  /** Fill the area under the line with a translucent gradient. */
  area?: boolean;
  /** Render a marker on the latest point. */
  showLastPoint?: boolean;
  /**
   * Color tone. `auto` derives the tone from the series trend:
   * success when rising, destructive when falling, muted when flat.
   */
  tone?: SparklineTone;
  /** Accessible label describing the series. */
  label?: string;
  class?: string;
}
