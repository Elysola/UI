import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = readFileSync(fileURLToPath(new URL("./ApiReference.vue", import.meta.url)), "utf8");

describe("ApiReference component contract", () => {
  it("supports props, events, slots, and exposes sections", () => {
    expect(source).toContain("props");
    expect(source).toContain("events");
    expect(source).toContain("slots");
    expect(source).toContain("exposes");
    expect(source).toContain("visibleSections");
  });

  it("provides accessible tabs and semantic table styles", () => {
    expect(source).toContain('role="tablist"');
    expect(source).toContain('role="tabpanel"');
    expect(source).toContain("bg-card");
    expect(source).toContain("border-border");
  });

  it("supports required, deprecated, and version metadata", () => {
    expect(source).toContain("row.required");
    expect(source).toContain("row.deprecated");
    expect(source).toContain("row.version");
  });
});
