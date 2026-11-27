// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import JsonViewer from "./JsonViewer.vue";

const sample = {
  metadata: {
    name: "gateway-api",
    namespace: "production",
    labels: { app: "gateway", tier: "edge" },
  },
  spec: {
    replicas: 5,
    paused: false,
    strategy: null,
    containers: [{ image: "gateway:v1.5.0", ports: [8080, 9090] }],
  },
};

describe("JsonViewer", () => {
  it("renders expandable object nodes with key counts", () => {
    const wrapper = mount(JsonViewer, { props: { data: sample, initialExpandDepth: 0 } });
    expect(wrapper.text()).toContain("2 keys");
  });

  it("expands nodes according to initialExpandDepth", () => {
    const wrapper = mount(JsonViewer, { props: { data: sample, initialExpandDepth: 2 } });
    expect(wrapper.text()).toContain('"name"');
    expect(wrapper.text()).toContain('"gateway-api"');
    expect(wrapper.text()).toContain('"replicas"');
  });

  it("toggles a node open and closed on click", async () => {
    const wrapper = mount(JsonViewer, { props: { data: sample, initialExpandDepth: 0 } });
    const text0 = wrapper.text();
    expect(text0).not.toContain('"replicas"');
    const rootToggle = wrapper.find("button[aria-expanded]");
    await rootToggle.trigger("click");
    expect(wrapper.text()).toContain('"metadata"');
    // nested nodes still collapsed — expand spec to reach its leaves
    const specToggle = wrapper.findAll("button[aria-expanded]")[2];
    await specToggle.trigger("click");
    expect(wrapper.text()).toContain('"replicas"');
  });

  it("renders primitive values with correct formatting", () => {
    const wrapper = mount(JsonViewer, {
      props: { data: sample, initialExpandDepth: 10 },
    });
    const text = wrapper.text();
    expect(text).toContain('"gateway:v1.5.0"');
    expect(text).toContain("5");
    expect(text).toContain("false");
    expect(text).toContain("null");
  });

  it("renders arrays with numeric indexes", () => {
    const wrapper = mount(JsonViewer, { props: { data: sample, initialExpandDepth: 10 } });
    expect(wrapper.text()).toContain("8080");
    expect(wrapper.text()).toContain("9090");
  });

  it("handles primitive root values", () => {
    const wrapper = mount(JsonViewer, { props: { data: 42, rootName: "value" } });
    expect(wrapper.text()).toContain("42");
  });

  it("shows copy buttons on leaves when copyable", () => {
    const withCopy = mount(JsonViewer, {
      props: { data: { key: "value" }, copyable: true, initialExpandDepth: 5 },
    });
    expect(withCopy.find("button[aria-label='copy value']").exists()).toBe(true);
    const withoutCopy = mount(JsonViewer, {
      props: { data: { key: "value" }, initialExpandDepth: 5 },
    });
    expect(withoutCopy.find("button[aria-label='copy value']").exists()).toBe(false);
  });
});
