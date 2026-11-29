// @vitest-environment jsdom
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import Terminal from "./Terminal.vue";

const ESC = "\x1b";

describe("Terminal", () => {
  it("renders plain content lines", () => {
    const wrapper = mount(Terminal, { props: { content: "line one\nline two" } });
    expect(wrapper.text()).toContain("line one");
    expect(wrapper.text()).toContain("line two");
  });

  it("renders colored ANSI spans with inline styles", () => {
    const wrapper = mount(Terminal, {
      props: { content: `${ESC}[31merror text${ESC}[0m` },
    });
    const colored = wrapper.find("span[style*='color']");
    expect(colored.exists()).toBe(true);
    expect(colored.text()).toBe("error text");
  });

  it("applies bold and underline classes for SGR attributes", () => {
    const wrapper = mount(Terminal, {
      props: { content: `${ESC}[1;4memphasis${ESC}[0m` },
    });
    const span = wrapper.find(".font-bold");
    expect(span.exists()).toBe(true);
    expect(span.classes()).toContain("underline");
  });

  it("shows the empty state when content is empty", () => {
    const wrapper = mount(Terminal, { props: { content: "" } });
    expect(wrapper.text()).toContain("No output");
  });

  it("renders custom empty text", () => {
    const wrapper = mount(Terminal, {
      props: { content: "", emptyText: "构建尚未开始" },
    });
    expect(wrapper.text()).toContain("构建尚未开始");
  });

  it("shows line numbers when enabled", () => {
    const wrapper = mount(Terminal, {
      props: { content: "a\nb\nc", showLineNumbers: true },
    });
    expect(wrapper.text()).toContain("1");
    expect(wrapper.text()).toContain("3");
  });

  it("renders the blinking cursor only when enabled", () => {
    const without = mount(Terminal, { props: { content: "x" } });
    expect(without.find(".terminal-cursor").exists()).toBe(false);
    const withCursor = mount(Terminal, { props: { content: "x", showCursor: true } });
    expect(withCursor.find(".terminal-cursor").exists()).toBe(true);
  });

  it("renders the title and line count", () => {
    const wrapper = mount(Terminal, {
      props: { content: "a\nb", title: "Build Output" },
    });
    expect(wrapper.text()).toContain("Build Output");
    expect(wrapper.text()).toContain("2 lines");
  });

  it("hides ANSI sequences from the rendered output", () => {
    const wrapper = mount(Terminal, {
      props: { content: `${ESC}[1;32m✓${ESC}[0m done` },
    });
    expect(wrapper.text()).toContain("✓ done");
    expect(wrapper.text()).not.toContain("[1;32m");
  });

  it("uses the log role for accessibility", () => {
    const wrapper = mount(Terminal, { props: { content: "x" } });
    expect(wrapper.find("[role='log']").exists()).toBe(true);
  });
});
