import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = readFileSync(fileURLToPath(new URL("./FeedbackBar.vue", import.meta.url)), "utf8");

describe("FeedbackBar component contract", () => {
  it("supports editing, issue reporting, sharing, and copying", () => {
    expect(source).toContain("editUrl");
    expect(source).toContain("issueUrl");
    expect(source).toContain("sharePage");
    expect(source).toContain("copyPageUrl");
  });

  it("supports accessible document feedback and update metadata", () => {
    expect(source).toContain('aria-label="文档反馈"');
    expect(source).toContain("feedback");
    expect(source).toContain("updatedAt");
    expect(source).toContain("border-border");
  });
});
