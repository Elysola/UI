import { describe, expect, it } from "vitest";
import { collapseContext, diffLines } from "./diffUtils";

describe("diffLines", () => {
  it("returns only context lines for identical texts", () => {
    const result = diffLines("a\nb\nc", "a\nb\nc");
    expect(result.addedCount).toBe(0);
    expect(result.removedCount).toBe(0);
    expect(result.unchangedCount).toBe(3);
    expect(result.lines.every((line) => line.type === "context")).toBe(true);
  });

  it("detects added lines with correct line numbers", () => {
    const result = diffLines("a\nc", "a\nb\nc");
    expect(result.addedCount).toBe(1);
    const added = result.lines.find((line) => line.type === "added");
    expect(added?.content).toBe("b");
    expect(added?.newLineNumber).toBe(2);
    expect(added?.oldLineNumber).toBeUndefined();
  });

  it("detects removed lines with correct line numbers", () => {
    const result = diffLines("a\nb\nc", "a\nc");
    expect(result.removedCount).toBe(1);
    const removed = result.lines.find((line) => line.type === "removed");
    expect(removed?.content).toBe("b");
    expect(removed?.oldLineNumber).toBe(2);
    expect(removed?.newLineNumber).toBeUndefined();
  });

  it("handles a modification as removal plus addition", () => {
    const result = diffLines("replicas: 2", "replicas: 4");
    expect(result.removedCount).toBe(1);
    expect(result.addedCount).toBe(1);
    expect(result.unchangedCount).toBe(0);
  });

  it("handles empty inputs", () => {
    expect(diffLines("", "").lines).toEqual([]);
    expect(diffLines("", "new").addedCount).toBe(1);
    expect(diffLines("old", "").removedCount).toBe(1);
  });

  it("ignores a trailing newline artifact", () => {
    const withTrailing = diffLines("a\n", "a\n");
    expect(withTrailing.unchangedCount).toBe(1);
  });

  it("reconstructs both texts from the diff", () => {
    const oldText = "one\ntwo\nthree\nfour";
    const newText = "one\n2\nthree\nfour\nfive";
    const result = diffLines(oldText, newText);
    const rebuiltOld = result.lines
      .filter((line) => line.type !== "added")
      .map((line) => line.content)
      .join("\n");
    const rebuiltNew = result.lines
      .filter((line) => line.type !== "removed")
      .map((line) => line.content)
      .join("\n");
    expect(rebuiltOld).toBe(oldText);
    expect(rebuiltNew).toBe(newText);
  });
});

describe("collapseContext", () => {
  function makeLines(contextBefore: number, contextAfter: number) {
    const lines = [];
    for (let i = 0; i < contextBefore; i += 1) {
      lines.push({ type: "context" as const, content: `pre-${i}` });
    }
    lines.push({ type: "added" as const, content: "changed" });
    for (let i = 0; i < contextAfter; i += 1) {
      lines.push({ type: "context" as const, content: `post-${i}` });
    }
    return lines;
  }

  it("collapses long context runs into gaps", () => {
    const rows = collapseContext(makeLines(10, 10), 3);
    const gaps = rows.filter((row) => row.kind === "gap");
    expect(gaps).toHaveLength(2);
    expect(gaps[0].hiddenCount).toBe(4);
    expect(gaps[1].hiddenCount).toBe(4);
  });

  it("keeps short runs fully expanded", () => {
    const rows = collapseContext(makeLines(3, 3), 3);
    expect(rows.every((row) => row.kind === "line")).toBe(true);
  });

  it("never hides change lines", () => {
    const rows = collapseContext(makeLines(10, 10), 3);
    const changeRow = rows.find((row) => row.line?.type === "added");
    expect(changeRow).toBeDefined();
  });

  it("negative context disables collapsing", () => {
    const lines = makeLines(10, 10);
    const rows = collapseContext(lines, -1);
    expect(rows).toHaveLength(lines.length);
    expect(rows.every((row) => row.kind === "line")).toBe(true);
  });
});
