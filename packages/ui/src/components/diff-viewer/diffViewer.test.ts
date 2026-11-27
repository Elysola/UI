// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import DiffViewer from "./DiffViewer.vue";

const oldText = [
  "server:",
  "  host: 0.0.0.0",
  "  port: 8080",
  "  workers: 2",
  "logging:",
  "  level: info",
].join("\n");

const newText = [
  "server:",
  "  host: 0.0.0.0",
  "  port: 9090",
  "  workers: 4",
  "logging:",
  "  level: debug",
  "  format: json",
].join("\n");

describe("DiffViewer", () => {
  it("renders change statistics in the header", () => {
    const wrapper = mount(DiffViewer, { props: { oldText, newText } });
    expect(wrapper.text()).toContain("+4");
    expect(wrapper.text()).toContain("−3");
  });

  it("renders added and removed rows in unified mode", () => {
    const wrapper = mount(DiffViewer, { props: { oldText, newText, contextLines: -1 } });
    const html = wrapper.html();
    expect(html).toContain("port: 8080");
    expect(html).toContain("port: 9090");
    expect(wrapper.findAll(".bg-red-500\\/10").length).toBeGreaterThan(0);
    expect(wrapper.findAll(".bg-emerald-500\\/10").length).toBeGreaterThan(0);
  });

  it("collapses long unchanged runs into gap markers", () => {
    const padding = Array.from({ length: 30 }, (_, i) => `line-${i}`).join("\n");
    const before = `${padding}\nold-value`;
    const after = `${padding}\nnew-value`;
    const wrapper = mount(DiffViewer, { props: { oldText: before, newText: after } });
    expect(wrapper.text()).toContain("隐藏");
  });

  it("renders split mode with both labels", () => {
    const wrapper = mount(DiffViewer, {
      props: { oldText, newText, mode: "split", oldLabel: "v1 配置", newLabel: "v2 配置" },
    });
    expect(wrapper.text()).toContain("v1 配置");
    expect(wrapper.text()).toContain("v2 配置");
    // paired rows: removed and added content both present
    expect(wrapper.text()).toContain("port: 8080");
    expect(wrapper.text()).toContain("port: 9090");
  });

  it("shows the no-change state for identical texts", () => {
    const wrapper = mount(DiffViewer, { props: { oldText, newText: oldText } });
    expect(wrapper.text()).toContain("无变更");
  });

  it("honours custom labels in unified header", () => {
    const wrapper = mount(DiffViewer, {
      props: { oldText, newText, oldLabel: "生产环境", newLabel: "预发环境" },
    });
    expect(wrapper.text()).toContain("生产环境");
    expect(wrapper.text()).toContain("预发环境");
  });
});
