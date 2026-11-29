// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import BarChart from "./BarChart.vue";
import DonutChart from "./DonutChart.vue";
import Gauge from "./Gauge.vue";
import LineChart from "./LineChart.vue";

const labels = ["00:00", "00:05", "00:10", "00:15", "00:20"];
const series = [
  { name: "CPU", data: [42, 58, 66, 51, 74] },
  { name: "Memory", data: [30, 34, 48, 45, 52] },
];

describe("LineChart", () => {
  it("renders one path per series", () => {
    const wrapper = mount(LineChart, {
      props: { series, labels, label: "Resource usage" },
    });
    const linePaths = wrapper.findAll('path[stroke-linecap="round"]');
    expect(linePaths).toHaveLength(2);
  });

  it("renders y-axis ticks and gridlines", () => {
    const wrapper = mount(LineChart, { props: { series, labels } });
    const texts = wrapper.findAll("text");
    expect(texts.length).toBeGreaterThan(0);
    const gridlines = wrapper.findAll("line");
    expect(gridlines.length).toBeGreaterThan(0);
  });

  it("renders the legend with series names", () => {
    const wrapper = mount(LineChart, { props: { series, labels } });
    expect(wrapper.text()).toContain("CPU");
    expect(wrapper.text()).toContain("Memory");
  });

  it("renders area fills when area is enabled", () => {
    const wrapper = mount(LineChart, { props: { series, labels, area: true } });
    expect(wrapper.findAll("linearGradient")).toHaveLength(2);
  });

  it("renders point markers when enabled", () => {
    const wrapper = mount(LineChart, {
      props: { series: [series[0]], labels, showPoints: true },
    });
    expect(wrapper.findAll("circle")).toHaveLength(5);
  });

  it("renders x labels with stride sampling", () => {
    const wrapper = mount(LineChart, { props: { series, labels } });
    expect(wrapper.text()).toContain("00:00");
  });

  it("handles empty series without crashing", () => {
    const wrapper = mount(LineChart, { props: { series: [], labels: [] } });
    expect(wrapper.find("svg").exists()).toBe(true);
  });

  it("has an accessible label", () => {
    const wrapper = mount(LineChart, {
      props: { series, labels, label: "Resource usage" },
    });
    expect(wrapper.find("svg").attributes("aria-label")).toBe("Resource usage");
    expect(wrapper.find("svg").attributes("role")).toBe("img");
  });
});

describe("BarChart", () => {
  it("renders one bar per series value in grouped mode", () => {
    const wrapper = mount(BarChart, { props: { series, labels } });
    expect(wrapper.findAll("rect")).toHaveLength(10);
  });

  it("renders one bar per series value in stacked mode", () => {
    const wrapper = mount(BarChart, { props: { series, labels, stacked: true } });
    expect(wrapper.findAll("rect")).toHaveLength(10);
  });

  it("supports negative values", () => {
    const wrapper = mount(BarChart, {
      props: { series: [{ name: "delta", data: [-5, 10, -3] }], labels: ["a", "b", "c"] },
    });
    const rects = wrapper.findAll("rect");
    expect(rects.length).toBe(3);
    for (const rect of rects) {
      expect(Number(rect.attributes("height"))).toBeGreaterThanOrEqual(1);
    }
  });

  it("handles empty series without crashing", () => {
    const wrapper = mount(BarChart, { props: { series: [] } });
    expect(wrapper.find("svg").exists()).toBe(true);
  });
});

describe("DonutChart", () => {
  const slices = [
    { name: "Running", value: 12 },
    { name: "Pending", value: 4 },
    { name: "Failed", value: 2 },
  ];

  it("renders one arc per non-zero slice", () => {
    const wrapper = mount(DonutChart, { props: { slices } });
    expect(wrapper.findAll("path")).toHaveLength(3);
  });

  it("renders percentages in the legend", () => {
    const wrapper = mount(DonutChart, { props: { slices } });
    expect(wrapper.text()).toContain("67%");
    expect(wrapper.text()).toContain("Running");
  });

  it("renders center label and value", () => {
    const wrapper = mount(DonutChart, {
      props: { slices, centerValue: "18", centerLabel: "pods" },
    });
    expect(wrapper.text()).toContain("18");
    expect(wrapper.text()).toContain("pods");
  });

  it("renders a full ring for a sole slice", () => {
    const wrapper = mount(DonutChart, { props: { slices: [{ name: "All", value: 10 }] } });
    const path = wrapper.find("path");
    expect(path.exists()).toBe(true);
    // full-ring path uses four arc commands
    expect((path.attributes("d")?.match(/A /g) ?? []).length).toBe(4);
  });

  it("renders an empty track when all values are zero", () => {
    const wrapper = mount(DonutChart, { props: { slices: [{ name: "None", value: 0 }] } });
    expect(wrapper.findAll("path")).toHaveLength(0);
    expect(wrapper.find("circle").exists()).toBe(true);
  });

  it("respects custom slice colors", () => {
    const wrapper = mount(DonutChart, {
      props: {
        slices: [
          { name: "a", value: 1, color: "#ff0000" },
          { name: "b", value: 1 },
        ],
      },
    });
    expect(wrapper.html()).toContain("#ff0000");
  });
});

describe("Gauge", () => {
  it("renders value arc proportional to ratio", () => {
    const wrapper = mount(Gauge, { props: { value: 50, max: 100 } });
    const paths = wrapper.findAll("path");
    expect(paths.length).toBeGreaterThanOrEqual(2);
  });

  it("shows the value and unit", () => {
    const wrapper = mount(Gauge, { props: { value: 73, unit: "%" } });
    expect(wrapper.text()).toContain("73");
    expect(wrapper.text()).toContain("%");
  });

  it("uses success color below the warning threshold", () => {
    const wrapper = mount(Gauge, { props: { value: 30 } });
    expect(wrapper.html()).toContain("var(--success)");
  });

  it("uses warning color beyond the warning threshold", () => {
    const wrapper = mount(Gauge, { props: { value: 75 } });
    expect(wrapper.html()).toContain("var(--warning)");
  });

  it("uses destructive color beyond the critical threshold", () => {
    const wrapper = mount(Gauge, { props: { value: 95 } });
    expect(wrapper.html()).toContain("var(--destructive)");
  });

  it("clamps out-of-range values", () => {
    const wrapper = mount(Gauge, { props: { value: 250, max: 100 } });
    expect(wrapper.find("svg").exists()).toBe(true);
  });

  it("renders no value arc at zero", () => {
    const wrapper = mount(Gauge, { props: { value: 0 } });
    // only the background track
    expect(wrapper.findAll("path")).toHaveLength(1);
  });
});
