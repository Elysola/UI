import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = readFileSync(fileURLToPath(new URL("./FileUpload.vue", import.meta.url)), "utf8");

describe("FileUpload component contract", () => {
  it("supports controlled and uncontrolled file lists", () => {
    expect(source).toContain("modelValue?: FileUploadItem[]");
    expect(source).toContain("defaultItems?: FileUploadItem[]");
    expect(source).toContain('"update:modelValue"');
    expect(source).toContain(
      "const items = computed(() => props.modelValue ?? uncontrolledItems.value)",
    );
  });

  it("uses semantic design tokens for interactive and status states", () => {
    expect(source).toContain("border-border");
    expect(source).toContain("bg-card");
    expect(source).toContain("text-primary");
    expect(source).toContain("bg-success/10 text-success");
    expect(source).toContain("bg-destructive/10 text-destructive");
  });

  it("keeps keyboard support and lifecycle events", () => {
    expect(source).toContain('@keydown.enter.prevent="openPicker"');
    expect(source).toContain('@keydown.space.prevent="openPicker"');
    expect(source).toContain('emit("success", completed)');
    expect(source).toContain('emit("cancel", cancelled)');
  });
});
