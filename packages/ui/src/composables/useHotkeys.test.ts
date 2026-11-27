// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { isEditableTarget, matchShortcut, parseShortcut, useHotkeys } from "./useHotkeys";

function keydown(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  return new KeyboardEvent("keydown", { key, bubbles: true, ...init });
}

describe("parseShortcut", () => {
  it("parses mod combos", () => {
    expect(parseShortcut("mod+k")).toEqual({
      key: "k",
      mod: true,
      ctrl: false,
      meta: false,
      shift: false,
      alt: false,
    });
  });

  it("parses multi-modifier combos", () => {
    const parsed = parseShortcut("Mod + Shift + P");
    expect(parsed?.key).toBe("p");
    expect(parsed?.mod).toBe(true);
    expect(parsed?.shift).toBe(true);
  });

  it("accepts modifier aliases", () => {
    expect(parseShortcut("ctrl+alt+delete")?.ctrl).toBe(true);
    expect(parseShortcut("control+a")?.ctrl).toBe(true);
    expect(parseShortcut("cmd+s")?.meta).toBe(true);
  });

  it("returns null when no non-modifier key exists", () => {
    expect(parseShortcut("mod+shift")).toBeNull();
    expect(parseShortcut("")).toBeNull();
  });
});

describe("matchShortcut", () => {
  it("matches exact key and modifiers", () => {
    const parsed = parseShortcut("shift+a");
    if (!parsed) throw new Error("unreachable");
    expect(matchShortcut(keydown("a", { shiftKey: true }), parsed)).toBe(true);
    expect(matchShortcut(keydown("a"), parsed)).toBe(false);
    expect(matchShortcut(keydown("b", { shiftKey: true }), parsed)).toBe(false);
  });

  it("rejects stray ctrl/meta when not requested", () => {
    const parsed = parseShortcut("x");
    if (!parsed) throw new Error("unreachable");
    expect(matchShortcut(keydown("x", { ctrlKey: true }), parsed)).toBe(false);
    expect(matchShortcut(keydown("x", { metaKey: true }), parsed)).toBe(false);
    expect(matchShortcut(keydown("x"), parsed)).toBe(true);
  });
});

describe("isEditableTarget", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("detects inputs, textareas, and contenteditable hosts", () => {
    document.body.innerHTML = `
      <input id="i" />
      <textarea id="t"></textarea>
      <div contenteditable="true"><span id="c"></span></div>
      <div id="d"></div>
    `;
    expect(isEditableTarget(document.getElementById("i"))).toBe(true);
    expect(isEditableTarget(document.getElementById("t"))).toBe(true);
    expect(isEditableTarget(document.getElementById("c"))).toBe(true);
    expect(isEditableTarget(document.getElementById("d"))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});

describe("useHotkeys outside a component scope", () => {
  it("dispatches matching events to the handler", () => {
    const handler = vi.fn();
    useHotkeys("ctrl+k", handler, { ignoreEditable: false });
    window.dispatchEvent(keydown("k", { ctrlKey: true }));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("supports multiple shortcuts for one handler", () => {
    const handler = vi.fn();
    useHotkeys(["ctrl+k", "ctrl+p"], handler, { ignoreEditable: false });
    window.dispatchEvent(keydown("k", { ctrlKey: true }));
    window.dispatchEvent(keydown("p", { ctrlKey: true }));
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("ignores events from editable elements by default", () => {
    document.body.innerHTML = `<input id="i" />`;
    const input = document.getElementById("i");
    if (!input) throw new Error("missing fixture");
    const handler = vi.fn();
    useHotkeys("ctrl+k", handler);
    input.dispatchEvent(keydown("k", { ctrlKey: true }));
    expect(handler).not.toHaveBeenCalled();
    document.body.innerHTML = "";
  });

  it("does nothing when disabled", () => {
    const handler = vi.fn();
    useHotkeys("ctrl+k", handler, { enabled: false, ignoreEditable: false });
    window.dispatchEvent(keydown("k", { ctrlKey: true }));
    expect(handler).not.toHaveBeenCalled();
  });
});
