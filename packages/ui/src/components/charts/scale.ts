/** A value-to-pixel linear scale. */
export interface LinearScale {
  domainMin: number;
  domainMax: number;
  scale: (value: number) => number;
  ticks: number[];
}

/** Compute a "nice" step size (1/2/2.5/5 × 10ⁿ) covering the range. */
export const niceStep = (range: number, targetTicks: number): number => {
  if (range <= 0 || targetTicks <= 0) {
    return 1;
  }
  const raw = range / targetTicks;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normalized = raw / magnitude;
  if (normalized <= 1) {
    return magnitude;
  }
  if (normalized <= 2) {
    return 2 * magnitude;
  }
  if (normalized <= 2.5) {
    return 2.5 * magnitude;
  }
  if (normalized <= 5) {
    return 5 * magnitude;
  }
  return 10 * magnitude;
};

/**
 * Build a linear scale with a nice-rounded domain and evenly spaced ticks.
 * `outputMin`/`outputMax` describe the pixel range; inverted ranges (SVG
 * y-axis) are supported by passing outputMin > outputMax.
 */
export const createLinearScale = (options: {
  domainMin: number;
  domainMax: number;
  outputMin: number;
  outputMax: number;
  targetTicks?: number;
  clampZero?: boolean;
}): LinearScale => {
  const targetTicks = options.targetTicks ?? 4;
  let min = options.domainMin;
  let max = options.domainMax;

  if (options.clampZero) {
    if (min > 0) {
      min = 0;
    }
    if (max < 0) {
      max = 0;
    }
  }
  if (min === max) {
    if (min === 0) {
      max = 1;
    } else {
      const padding = Math.abs(min) * 0.1 || 1;
      min -= padding;
      max += padding;
    }
  }

  const step = niceStep(max - min, targetTicks);
  const niceMin = Math.floor(min / step) * step;
  const niceMax = Math.ceil(max / step) * step;

  const ticks: number[] = [];
  const start = Math.ceil(niceMin / step) * step;
  for (let value = start; value <= niceMax + step * 1e-9; value += step) {
    ticks.push(Number(value.toFixed(10)));
  }

  const span = niceMax - niceMin;
  const scale = (value: number): number => {
    const ratio = span === 0 ? 0 : (value - niceMin) / span;
    return options.outputMin + ratio * (options.outputMax - options.outputMin);
  };

  return { domainMin: niceMin, domainMax: niceMax, scale, ticks };
};

/** Format a tick value compactly for dense console charts. */
export const formatTick = (value: number): string => {
  if (value === 0) {
    return "0";
  }
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `${trimZeros(value / 1_000_000)}M`;
  }
  if (abs >= 1000) {
    return `${trimZeros(value / 1000)}k`;
  }
  if (Number.isInteger(value)) {
    return String(value);
  }
  if (abs < 0.01) {
    return value.toExponential(1);
  }
  return String(trimZeros(value));
};

const trimZeros = (value: number): string => {
  return Number(value.toFixed(2)).toString();
};

/** Clamp a value into a range, tolerant of inverted bounds. */
export const clamp = (value: number, min: number, max: number): number => {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return Math.min(hi, Math.max(lo, value));
};
