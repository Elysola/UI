// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import Sparkline from "./Sparkline.vue";
import {
  buildAreaPath,
  buildLinePath,
  buildSmoothPath,
  computeGeometry,
  normalizeSeries,
  seriesTrend,
} from "./sparklineUtils";

describe("sparkline geometry", () => {
  it("normalizes a series into viewBox space with inverted y", () => {
    const points = normalizeSeries([0, 5, 10], 100, 20, 0);
    expect(points).toHaveLength(3);
    expect(points[0]).toEqual({ x: 0, y: 20 });
    expect(points[2]).toEqual({ x: 100, y: 0 });
    expect(points[1].x).toBe(50);
    expect(points[1].y).toBe(10);
  });

  it("centers a flat series vertically", () => {
    const points = normalizeSeries([7, 7, 7], 90, 20, 0);
    for (const point of points) {
      expect(point.y).toBe(10);
    }
  });

  it("handles single-point and empty series", () => {
    expect(normalizeSeries([], 100, 20, 0)).toEqual([]);
    expect(normalizeSeries([3], 100, 20, 0)).toHaveLength(1);
  });

  it("builds line and area paths", () => {
    const points = normalizeSeries([1, 2, 3], 60, 20, 0);
    const line = buildLinePath(points);
    expect(line.startsWith("M")).toBe(true);
    expect(line).toContain("L");
    const area = buildAreaPath(line, points, 20);
    expect(area.endsWith("Z")).toBe(true);
  });

  it("smooth path uses quadratic segments", () => {
    const points = normalizeSeries([1, 3, 2, 4], 60, 20, 0);
    const smooth = buildSmoothPath(points);
    expect(smooth).toContain("Q");
  });

  it("computeGeometry reports min and max", () => {
    const geometry = computeGeometry([4, 9, 2, 7], { width: 60, height: 20 });
    expect(geometry.min).toBe(2);
    expect(geometry.max).toBe(9);
  });
});

describe("seriesTrend", () => {
  it("classifies rising, falling, and flat series", () => {
    expect(seriesTrend([1, 2, 3, 4])).toBe("up");
    expect(seriesTrend([4, 3, 2, 1])).toBe("down");
    expect(seriesTrend([5, 5, 5, 5])).toBe("flat");
    expect(seriesTrend([100, 100.5])).toBe("flat");
    expect(seriesTrend([])).toBe("flat");
  });
});

describe("Sparkline component", () => {
  it("renders an svg with a line path", () => {
    const wrapper = mount(Sparkline, {
      props: { data: [1, 3, 2, 5, 4], label: "CPU trend" },
    });
    const svg = wrapper.find("svg");
    expect(svg.exists()).toBe(true);
    expect(svg.attributes("role")).toBe("img");
    expect(svg.attributes("aria-label")).toBe("CPU trend");
    expect(wrapper.find("path[fill='none']").exists()).toBe(true);
  });

  it("derives auto tone colors from the series trend", () => {
    const rising = mount(Sparkline, { props: { data: [1, 5] } });
    expect(rising.find("path[fill='none']").attributes("stroke")).toBe("var(--success)");
    const falling = mount(Sparkline, { props: { data: [5, 1] } });
    expect(falling.find("path[fill='none']").attributes("stroke")).toBe("var(--destructive)");
    const flat = mount(Sparkline, { props: { data: [3, 3] } });
    expect(flat.find("path[fill='none']").attributes("stroke")).toBe("var(--muted-foreground)");
  });

  it("renders area fill and last-point marker when enabled", () => {
    const wrapper = mount(Sparkline, {
      props: { data: [1, 4, 2, 5], area: true, showLastPoint: true },
    });
    expect(wrapper.find("linearGradient").exists()).toBe(true);
    expect(wrapper.find("circle").exists()).toBe(true);
  });

  it("renders nothing harmful for empty data", () => {
    const wrapper = mount(Sparkline, { props: { data: [] } });
    expect(wrapper.find("path").exists()).toBe(false);
    expect(wrapper.find("svg").exists()).toBe(true);
  });
});
