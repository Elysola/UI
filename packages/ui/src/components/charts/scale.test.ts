import { describe, expect, it } from "vitest";
import { clamp, createLinearScale, formatTick, niceStep } from "./scale";

describe("niceStep", () => {
  it("returns nice round step sizes", () => {
    expect(niceStep(100, 4)).toBe(25);
    expect(niceStep(10, 4)).toBe(2.5);
    expect(niceStep(1000, 5)).toBe(200);
    expect(niceStep(1, 4)).toBe(0.25);
  });

  it("falls back to 1 for degenerate input", () => {
    expect(niceStep(0, 4)).toBe(1);
    expect(niceStep(10, 0)).toBe(1);
  });
});

describe("createLinearScale", () => {
  it("creates a scale mapping domain to output range", () => {
    const scale = createLinearScale({
      domainMin: 0,
      domainMax: 100,
      outputMin: 200,
      outputMax: 0,
    });
    expect(scale.scale(0)).toBe(200);
    expect(scale.scale(100)).toBe(0);
    expect(scale.scale(50)).toBe(100);
  });

  it("produces ticks inside the nice domain", () => {
    const scale = createLinearScale({
      domainMin: 3,
      domainMax: 97,
      outputMin: 0,
      outputMax: 100,
    });
    expect(scale.ticks.length).toBeGreaterThan(2);
    for (const tick of scale.ticks) {
      expect(tick).toBeGreaterThanOrEqual(scale.domainMin);
      expect(tick).toBeLessThanOrEqual(scale.domainMax);
    }
  });

  it("clamps zero into the domain when requested", () => {
    const scale = createLinearScale({
      domainMin: 50,
      domainMax: 100,
      outputMin: 0,
      outputMax: 100,
      clampZero: true,
    });
    expect(scale.domainMin).toBeLessThanOrEqual(0);
  });

  it("handles degenerate single-value domains", () => {
    const scale = createLinearScale({
      domainMin: 5,
      domainMax: 5,
      outputMin: 0,
      outputMax: 100,
    });
    expect(scale.domainMax).toBeGreaterThan(scale.domainMin);
    expect(Number.isFinite(scale.scale(5))).toBe(true);
  });

  it("handles zero-only data", () => {
    const scale = createLinearScale({
      domainMin: 0,
      domainMax: 0,
      outputMin: 0,
      outputMax: 100,
    });
    expect(Number.isFinite(scale.scale(0))).toBe(true);
  });

  it("handles negative ranges", () => {
    const scale = createLinearScale({
      domainMin: -100,
      domainMax: -10,
      outputMin: 0,
      outputMax: 100,
    });
    expect(scale.ticks.some((tick) => tick < 0)).toBe(true);
  });
});

describe("formatTick", () => {
  it("formats compact magnitudes", () => {
    expect(formatTick(0)).toBe("0");
    expect(formatTick(500)).toBe("500");
    expect(formatTick(1500)).toBe("1.5k");
    expect(formatTick(2_500_000)).toBe("2.5M");
    expect(formatTick(0.5)).toBe("0.5");
    expect(formatTick(-42)).toBe("-42");
  });
});

describe("clamp", () => {
  it("clamps into range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
    expect(clamp(0.5, 1, 0)).toBe(0.5);
  });
});
