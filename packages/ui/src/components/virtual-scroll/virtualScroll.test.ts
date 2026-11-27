// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import VirtualScroll from "./VirtualScroll.vue";

interface Row {
  id: number;
  label: string;
}

function rows(count: number): Row[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index,
    label: `row-${index}`,
  }));
}

describe("VirtualScroll", () => {
  it("renders only a window of the source rows", () => {
    const wrapper = mount(VirtualScroll, {
      props: { items: rows(10000), estimateSize: 36 },
      slots: {
        default: `<template #default="{ item }"><span class="row">{{ item.label }}</span></template>`,
      },
    });
    const rendered = wrapper.findAll(".row");
    expect(rendered.length).toBeGreaterThan(0);
    expect(rendered.length).toBeLessThan(100);
  });

  it("exposes item and index to the default slot", () => {
    const wrapper = mount(VirtualScroll, {
      props: { items: rows(500), estimateSize: 36 },
      slots: {
        default: `<template #default="{ item, index }"><span class="row">{{ index }}:{{ item.label }}</span></template>`,
      },
    });
    expect(wrapper.find(".row").text()).toBe("0:row-0");
  });

  it("sizes the canvas to the total estimated height", () => {
    const wrapper = mount(VirtualScroll, {
      props: { items: rows(100), estimateSize: 40 },
      slots: { default: `<template #default="{ item }">{{ item.label }}</template>` },
    });
    const canvas = wrapper.element.querySelector("div > div") as HTMLElement | null;
    expect(canvas?.style.height).toBe("4000px");
  });

  it("shows the empty state when there are no rows", () => {
    const wrapper = mount(VirtualScroll, {
      props: { items: [], emptyText: "没有数据" },
    });
    expect(wrapper.text()).toContain("没有数据");
  });

  it("uses itemKey for stable keys when provided", () => {
    const wrapper = mount(VirtualScroll, {
      props: { items: rows(100), itemKey: (row: unknown) => (row as Row).id },
      slots: { default: `<template #default="{ item }">{{ item.label }}</template>` },
    });
    expect(wrapper.findAll("[data-index]").length).toBeGreaterThan(0);
  });
});
