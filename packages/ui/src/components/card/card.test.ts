import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const cardSource = readFileSync(fileURLToPath(new URL("./Card.vue", import.meta.url)), "utf8");

describe("Card component token alignment", () => {
  it("uses semantic tokens for background, border, and text colors", () => {
    expect(cardSource).toContain("bg-card");
    expect(cardSource).toContain("ring-border");
    expect(cardSource).toContain("text-foreground");
    expect(cardSource).toContain("text-muted-foreground");
  });
});
