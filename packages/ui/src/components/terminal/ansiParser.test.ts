import { describe, expect, it } from "vitest";
import { parseAnsi, stripAnsi } from "./ansiParser";

const ESC = "\x1b";

describe("parseAnsi", () => {
  it("parses plain text into unstyled spans", () => {
    const lines = parseAnsi("hello world");
    expect(lines).toHaveLength(1);
    expect(lines[0].spans).toEqual([{ text: "hello world", style: {} }]);
  });

  it("splits input into lines", () => {
    const lines = parseAnsi("line1\nline2\nline3");
    expect(lines).toHaveLength(3);
    expect(lines[1].spans[0].text).toBe("line2");
  });

  it("applies basic SGR colors", () => {
    const lines = parseAnsi(`${ESC}[31mred text${ESC}[0m normal`);
    expect(lines[0].spans[0].text).toBe("red text");
    expect(lines[0].spans[0].style.fg).toBeTruthy();
    expect(lines[0].spans[1].text).toBe(" normal");
    expect(lines[0].spans[1].style.fg).toBeUndefined();
  });

  it("applies bold, underline and italic attributes", () => {
    const lines = parseAnsi(`${ESC}[1;4;3mstyled${ESC}[0m`);
    expect(lines[0].spans[0].style.bold).toBe(true);
    expect(lines[0].spans[0].style.underline).toBe(true);
    expect(lines[0].spans[0].style.italic).toBe(true);
  });

  it("supports 256-color sequences", () => {
    const lines = parseAnsi(`${ESC}[38;5;196mxterm${ESC}[0m`);
    expect(lines[0].spans[0].style.fg).toBe("#ff0000");
  });

  it("supports 24-bit RGB colors", () => {
    const lines = parseAnsi(`${ESC}[38;2;18;52;86mrgb${ESC}[0m`);
    expect(lines[0].spans[0].style.fg).toBe("#123456");
  });

  it("supports bright colors and backgrounds", () => {
    const lines = parseAnsi(`${ESC}[92mbright green${ESC}[0m`);
    expect(lines[0].spans[0].style.fg).toBe("#a6e3a1");
    const bg = parseAnsi(`${ESC}[41mred bg${ESC}[0m`);
    expect(bg[0].spans[0].style.bg).toBe("#f38ba8");
  });

  it("resets individual attributes selectively", () => {
    const lines = parseAnsi(`${ESC}[1;31mboth${ESC}[22m no-bold${ESC}[0m`);
    expect(lines[0].spans[1].style.bold).toBeUndefined();
    expect(lines[0].spans[1].style.fg).toBeTruthy();
  });

  it("merges adjacent spans with identical styles", () => {
    const lines = parseAnsi(`${ESC}[32mabc${ESC}[0m${ESC}[32mdef${ESC}[0m`);
    const greenSpans = lines[0].spans.filter((span) => span.style.fg);
    expect(greenSpans).toHaveLength(1);
    expect(greenSpans[0].text).toBe("abcdef");
  });

  it("keeps differently styled spans separate", () => {
    const lines = parseAnsi(`${ESC}[32mgreen${ESC}[0m plain`);
    expect(lines[0].spans).toHaveLength(2);
    expect(lines[0].spans[0].text).toBe("green");
    expect(lines[0].spans[1].text).toBe(" plain");
  });

  it("strips non-SGR CSI sequences like cursor movement", () => {
    const lines = parseAnsi(`start${ESC}[2A${ESC}[5Cend`);
    expect(lines[0].spans.map((s) => s.text).join("")).toBe("startend");
  });

  it("strips OSC sequences like window titles", () => {
    const lines = parseAnsi(`${ESC}]0;my title\x07visible`);
    expect(lines[0].spans.map((s) => s.text).join("")).toBe("visible");
  });

  it("handles carriage return as a line reset", () => {
    const lines = parseAnsi("10%\r20%");
    expect(lines).toHaveLength(1);
    expect(lines[0].spans.map((s) => s.text).join("")).toBe("20%");
  });

  it("carries styles across newlines", () => {
    const lines = parseAnsi(`${ESC}[31mred\nstill red${ESC}[0m`);
    expect(lines[1].spans[0].style.fg).toBeTruthy();
  });

  it("handles dim and strikethrough", () => {
    const lines = parseAnsi(`${ESC}[2;9mdead${ESC}[0m`);
    expect(lines[0].spans[0].style.dim).toBe(true);
    expect(lines[0].spans[0].style.strikethrough).toBe(true);
  });

  it("parses realistic build output", () => {
    const buildLog = `${ESC}[1m${ESC}[34m::${ESC}[0m Building project${ESC}[0m\n${ESC}[32m✓${ESC}[0m compiled in ${ESC}[1m342ms${ESC}[0m`;
    const lines = parseAnsi(buildLog);
    expect(lines).toHaveLength(2);
    const plain = lines.map((line) => line.spans.map((s) => s.text).join("")).join("\n");
    expect(plain).toContain("Building project");
    expect(plain).toContain("compiled in 342ms");
  });
});

describe("stripAnsi", () => {
  it("removes all escape sequences", () => {
    expect(stripAnsi(`${ESC}[1;31mred${ESC}[0m plain`)).toBe("red plain");
  });

  it("leaves plain text unchanged", () => {
    expect(stripAnsi("no escapes here")).toBe("no escapes here");
  });
});
