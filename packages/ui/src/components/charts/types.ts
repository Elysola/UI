/** One numeric series for line/area/bar charts. */
export interface ChartSeries {
  /** Series name, used in the legend and accessible description. */
  name: string;
  /** Numeric values, one per x-axis category. */
  data: number[];
  /** CSS color overriding the palette entry for this series. */
  color?: string;
}

/** Shared props for cartesian charts. */
export interface CartesianChartProps {
  /** Series to render. */
  series?: ChartSeries[];
  /** X-axis category labels, aligned with series data indexes. */
  labels?: string[];
  /** SVG viewport width in pixels. */
  width?: number;
  /** SVG viewport height in pixels. */
  height?: number;
  /** Render a legend row above the chart. */
  showLegend?: boolean;
  /** Render x-axis category labels. */
  showXAxis?: boolean;
  /** Render y-axis tick labels and grid lines. */
  showYAxis?: boolean;
  /** Approximate number of y-axis ticks. */
  yTicks?: number;
  /** Include zero in the y domain even when data is all-positive. */
  zeroBaseline?: boolean;
  /** Accessible label for the chart. */
  label?: string;
  class?: string;
}

/** Props for the `LineChart` component. */
export interface LineChartProps extends CartesianChartProps {
  /** Smooth lines with quadratic curves. */
  smooth?: boolean;
  /** Fill the area under each line with a translucent gradient. */
  area?: boolean;
  /** Render point markers. */
  showPoints?: boolean;
}

/** Props for the `BarChart` component. */
export interface BarChartProps extends CartesianChartProps {
  /** Stack series instead of grouping them side by side. */
  stacked?: boolean;
}

/** A single donut slice. */
export interface DonutSlice {
  name: string;
  value: number;
  color?: string;
}

/** Props for the `DonutChart` component. */
export interface DonutChartProps {
  slices?: DonutSlice[];
  /** SVG viewport edge length in pixels. */
  size?: number;
  /** Ring thickness in pixels. */
  thickness?: number;
  /** Text rendered in the ring center. */
  centerLabel?: string;
  /** Secondary text below the center label. */
  centerValue?: string;
  /** Render a legend list beside the ring. */
  showLegend?: boolean;
  /** Show percentage values in the legend. */
  showPercentages?: boolean;
  /** Accessible label for the chart. */
  label?: string;
  class?: string;
}

/** Props for the `Gauge` component. */
export interface GaugeProps {
  /** Current value. */
  value?: number;
  /** Minimum of the scale. */
  min?: number;
  /** Maximum of the scale. */
  max?: number;
  /** Unit suffix appended to the value label. */
  unit?: string;
  /** SVG viewport width in pixels. */
  width?: number;
  /** Semantic threshold ratios (0-1) coloring the arc: below warning is success, beyond critical is destructive. */
  warningAt?: number;
  criticalAt?: number;
  /** Caption below the value. */
  caption?: string;
  /** Accessible label for the gauge. */
  label?: string;
  class?: string;
}

/** Default categorical palette based on theme tokens. */
export const CHART_PALETTE = [
  "var(--primary)",
  "var(--success, #22c55e)",
  "var(--warning, #f59e0b)",
  "var(--destructive, #ef4444)",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

/** Resolve the palette color for a series index. */
export const paletteColor = (index: number, override?: string): string => {
  if (override) {
    return override;
  }
  return CHART_PALETTE[index % CHART_PALETTE.length];
};
