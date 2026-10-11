import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = readFileSync(fileURLToPath(new URL("./SecretField.vue", import.meta.url)), "utf8");

describe("SecretField component contract", () => {
  it("supports masking, revealing, and controlled input", () => {
    expect(source).toContain("type=\"isRevealed ? 'text' : 'password'\"");
    expect(source).toContain("update:modelValue");
    expect(source).toContain("isRevealed");
  });

  it("copies the real value without revealing it first", () => {
    expect(source).toContain("navigator.clipboard.writeText(String(props.modelValue))");
    expect(source).toContain("copyValue");
    expect(source).toContain("copyable");
  });

  it("uses semantic field tokens and accessible controls", () => {
    expect(source).toContain("bg-card");
    expect(source).toContain("ring-border");
    expect(source).toContain("aria-label");
    expect(source).toContain("aria-live");
  });
});
