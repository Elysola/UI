export interface SparklinePoint {
  x: number;
  y: number;
}

export interface SparklineGeometry {
  /** Normalized coordinates in viewBox space. */
  points: SparklinePoint[];
  /** SVG path for the line itself. */
  linePath: string;
  /** SVG path closed against the baseline, for area fills. */
  areaPath: string;
  /** Minimum and maximum values of the series. */
  min: number;
  max: number;
}

/**
 * Project a numeric series into viewBox coordinates. The y axis is inverted
 * because SVG origin sits at the top-left. A flat series is centered
 * vertically instead of collapsing onto one edge.
 */
export function normalizeSeries(
  data: number[],
  width: number,
  height: number,
  padding = 1,
): SparklinePoint[] {
  if (data.length === 0) return [];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min;
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;
  const stepX = data.length > 1 ? usableWidth / (data.length - 1) : 0;

  return data.map((value, index) => {
    const x = padding + index * stepX;
    const ratio = range === 0 ? 0.5 : (value - min) / range;
    const y = padding + usableHeight * (1 - ratio);
    return { x, y };
  });
}

function formatNumber(value: number): string {
  return Number(value.toFixed(2)).toString();
}

/** Polyline path through every point (straight segments). */
export function buildLinePath(points: SparklinePoint[]): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  const segments = rest.map((point) => `L${formatNumber(point.x)} ${formatNumber(point.y)}`);
  return `M${formatNumber(first.x)} ${formatNumber(first.y)} ${segments.join(" ")}`;
}

/** Smooth path using midpoint quadratic curves. */
export function buildSmoothPath(points: SparklinePoint[]): string {
  if (points.length < 3) return buildLinePath(points);
  const parts: string[] = [`M${formatNumber(points[0].x)} ${formatNumber(points[0].y)}`];
  for (let index = 1; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const midX = (current.x + next.x) / 2;
    const midY = (current.y + next.y) / 2;
    parts.push(
      `Q${formatNumber(current.x)} ${formatNumber(current.y)} ${formatNumber(midX)} ${formatNumber(midY)}`,
    );
  }
  const last = points[points.length - 1];
  parts.push(`L${formatNumber(last.x)} ${formatNumber(last.y)}`);
  return parts.join(" ");
}

/** Close a line path against the bottom edge to form a fillable area. */
export function buildAreaPath(linePath: string, points: SparklinePoint[], height: number): string {
  if (points.length === 0 || !linePath) return "";
  const first = points[0];
  const last = points[points.length - 1];
  return `${linePath} L${formatNumber(last.x)} ${formatNumber(height)} L${formatNumber(first.x)} ${formatNumber(height)} Z`;
}

export interface SparklineGeometryOptions {
  width: number;
  height: number;
  padding?: number;
  smooth?: boolean;
}

/** Compute the full geometry for a series in one pass. */
export function computeGeometry(
  data: number[],
  options: SparklineGeometryOptions,
): SparklineGeometry {
  const { width, height, padding = 1, smooth = false } = options;
  const points = normalizeSeries(data, width, height, padding);
  const linePath = smooth ? buildSmoothPath(points) : buildLinePath(points);
  return {
    points,
    linePath,
    areaPath: buildAreaPath(linePath, points, height),
    min: data.length ? Math.min(...data) : 0,
    max: data.length ? Math.max(...data) : 0,
  };
}

/** Trend classification of a series by comparing its endpoints. */
export function seriesTrend(data: number[], toleranceRatio = 0.02): "up" | "down" | "flat" {
  if (data.length < 2) return "flat";
  const first = data[0];
  const last = data[data.length - 1];
  const scale = Math.max(Math.abs(first), Math.abs(last), 1);
  const delta = (last - first) / scale;
  if (delta > toleranceRatio) return "up";
  if (delta < -toleranceRatio) return "down";
  return "flat";
}
