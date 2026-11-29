import { describe, expect, it } from "vitest";
import { getPathValue } from "./types";
import { validateValue } from "./validation";

const context = { path: "name", model: {} };

describe("validateValue", () => {
  it("passes when no rules are given", async () => {
    expect(await validateValue("x", [], context)).toBeUndefined();
  });

  it("flags missing required values", async () => {
    const rules = [{ required: true, message: "必填" }];
    expect(await validateValue(undefined, rules, context)).toBe("必填");
    expect(await validateValue(null, rules, context)).toBe("必填");
    expect(await validateValue("", rules, context)).toBe("必填");
    expect(await validateValue("  ", rules, context)).toBe("必填");
    expect(await validateValue([], rules, context)).toBe("必填");
    expect(await validateValue("value", rules, context)).toBeUndefined();
    expect(await validateValue(0, rules, context)).toBeUndefined();
    expect(await validateValue(false, rules, context)).toBeUndefined();
  });

  it("prefers requiredMessage over the shared message", async () => {
    const rules = [{ required: true, message: "invalid", requiredMessage: "required!" }];
    expect(await validateValue("", rules, context)).toBe("required!");
  });

  it("skips non-required rules for empty optional values", async () => {
    const rules = [{ min: 5, message: "太短" }];
    expect(await validateValue(undefined, rules, context)).toBeUndefined();
    expect(await validateValue("", rules, context)).toBeUndefined();
    expect(await validateValue("abc", rules, context)).toBe("太短");
  });

  it("validates string length with min, max and len", async () => {
    expect(await validateValue("ab", [{ min: 3, message: "m" }], context)).toBe("m");
    expect(await validateValue("abcd", [{ max: 3, message: "m" }], context)).toBe("m");
    expect(await validateValue("ab", [{ len: 3, message: "m" }], context)).toBe("m");
    expect(await validateValue("abc", [{ len: 3, message: "m" }], context)).toBeUndefined();
  });

  it("treats numeric min/max as value range for numbers", async () => {
    expect(await validateValue(2, [{ min: 3, message: "m" }], context)).toBe("m");
    expect(await validateValue(10, [{ max: 3, message: "m" }], context)).toBe("m");
    expect(await validateValue(3, [{ min: 3, max: 3, message: "m" }], context)).toBeUndefined();
  });

  it("validates array length", async () => {
    expect(await validateValue(["a"], [{ min: 2, message: "m" }], context)).toBe("m");
    expect(await validateValue(["a", "b"], [{ min: 2, message: "m" }], context)).toBeUndefined();
  });

  it("validates patterns against strings", async () => {
    const rules = [{ pattern: /^[a-z-]+$/, message: "格式错误" }];
    expect(await validateValue("abc-def", rules, context)).toBeUndefined();
    expect(await validateValue("ABC", rules, context)).toBe("格式错误");
  });

  it("validates enum membership", async () => {
    const rules = [{ enum: ["small", "large"], message: "不支持" }];
    expect(await validateValue("small", rules, context)).toBeUndefined();
    expect(await validateValue("medium", rules, context)).toBe("不支持");
  });

  it("supports sync custom validators", async () => {
    const rules = [
      {
        validator: (value: unknown) =>
          typeof value === "string" && value.includes("x") ? "含有 x" : undefined,
      },
    ];
    expect(await validateValue("oxo", rules, context)).toBe("含有 x");
    expect(await validateValue("ok", rules, context)).toBeUndefined();
  });

  it("supports async custom validators", async () => {
    const rules = [
      {
        validator: async (value: unknown) => {
          await Promise.resolve();
          return value === "taken" ? "已被占用" : undefined;
        },
      },
    ];
    expect(await validateValue("taken", rules, context)).toBe("已被占用");
    expect(await validateValue("free", rules, context)).toBeUndefined();
  });

  it("validator returning false falls back to the rule message", async () => {
    const rules = [{ validator: () => false, message: "nope" }];
    expect(await validateValue("x", rules, context)).toBe("nope");
  });

  it("returns the first failing rule only", async () => {
    const rules = [
      { min: 10, message: "first" },
      { pattern: /^x/, message: "second" },
    ];
    expect(await validateValue("abc", rules, context)).toBe("first");
  });

  it("passes the path and model into custom validators", async () => {
    const model = { a: 1 };
    const rules = [
      {
        validator: (_value: unknown, ctx: { path: string; model: Record<string, unknown> }) =>
          ctx.path === "spec.name" && ctx.model === model ? undefined : "ctx broken",
      },
    ];
    expect(await validateValue("x", rules, { path: "spec.name", model })).toBeUndefined();
  });
});

describe("getPathValue", () => {
  it("reads nested values via dot paths", () => {
    const model = { spec: { replicas: 3, template: { image: "app:v1" } } };
    expect(getPathValue(model, "spec.replicas")).toBe(3);
    expect(getPathValue(model, "spec.template.image")).toBe("app:v1");
  });

  it("returns undefined for missing or broken paths", () => {
    expect(getPathValue({ a: null }, "a.b.c")).toBeUndefined();
    expect(getPathValue({}, "x")).toBeUndefined();
    expect(getPathValue(undefined, "x")).toBeUndefined();
  });
});
