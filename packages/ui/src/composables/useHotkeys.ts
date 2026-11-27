import { getCurrentScope, onMounted, onScopeDispose } from "vue";

export interface ParsedShortcut {
  /** Non-modifier key, compared case-insensitively against `event.key`. */
  key: string;
  /** `mod` = Cmd on macOS, Ctrl elsewhere. */
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
}

const MODIFIER_ALIASES = new Set(["mod", "ctrl", "control", "meta", "cmd", "shift", "alt"]);

/**
 * Parse a human shortcut string such as `"mod+shift+p"` into its parts.
 * Returns `null` when no non-modifier key is present.
 */
export function parseShortcut(shortcut: string): ParsedShortcut | null {
  const parts = shortcut
    .toLowerCase()
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.find((part) => !MODIFIER_ALIASES.has(part));
  if (!key) return null;
  const has = (...names: string[]) => parts.some((part) => names.includes(part));
  return {
    key,
    mod: has("mod"),
    ctrl: has("ctrl", "control"),
    meta: has("meta", "cmd"),
    shift: has("shift"),
    alt: has("alt"),
  };
}

/** Whether the current platform treats `mod` as the Meta (Cmd) key. */
export function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /mac/i.test(navigator.platform);
}

/** Test whether a keyboard event matches a parsed shortcut. */
export function matchShortcut(event: KeyboardEvent, parsed: ParsedShortcut): boolean {
  if (event.key.toLowerCase() !== parsed.key) return false;
  if (event.shiftKey !== parsed.shift) return false;
  if (event.altKey !== parsed.alt) return false;
  const wantMod = parsed.mod ? (isMacPlatform() ? event.metaKey : event.ctrlKey) : true;
  const wantCtrl = parsed.ctrl ? event.ctrlKey : true;
  const wantMeta = parsed.meta ? event.metaKey : true;
  // When neither `mod` nor an explicit modifier is requested, the event must
  // not carry any of ctrl/meta (but modifiers explicitly requested are fine).
  const explicitCtrl = parsed.ctrl || (parsed.mod && !isMacPlatform());
  const explicitMeta = parsed.meta || (parsed.mod && isMacPlatform());
  if (!explicitCtrl && event.ctrlKey) return false;
  if (!explicitMeta && event.metaKey) return false;
  return wantMod && wantCtrl && wantMeta;
}

/** Whether a keyboard event originates from a text-editing element. */
export function isEditableTarget(target: EventTarget | null): boolean {
  const element = target instanceof HTMLElement ? target : null;
  return Boolean(element?.closest('input, textarea, select, [contenteditable="true"]'));
}

export type HotkeyHandler = (event: KeyboardEvent) => void;

export interface UseHotkeysOptions {
  /** Target the listener attaches to. Default `window`. */
  target?: Window | HTMLElement | (() => Window | HTMLElement | null | undefined);
  /** Ignore events originating in editable elements. Default `true`. */
  ignoreEditable?: boolean;
  /** Whether the binding is active. Default `true`. */
  enabled?: boolean;
  /** Use capture-phase listening. Default `false`. */
  capture?: boolean;
}

/**
 * Bind keyboard shortcuts on window or a specific element. Shortcuts use the
 * `"mod+shift+p"` grammar where `mod` resolves to Cmd on macOS and Ctrl
 * elsewhere. The listener is removed automatically on scope disposal.
 */
export function useHotkeys(
  shortcut: string | string[],
  handler: HotkeyHandler,
  options: UseHotkeysOptions = {},
): void {
  const { target, ignoreEditable = true, enabled = true, capture = false } = options;

  const shortcuts = (Array.isArray(shortcut) ? shortcut : [shortcut])
    .map(parseShortcut)
    .filter((parsed): parsed is ParsedShortcut => parsed !== null);

  if (!enabled || shortcuts.length === 0) return;

  const listener: EventListener = (event) => {
    if (!(event instanceof KeyboardEvent)) return;
    if (ignoreEditable && isEditableTarget(event.target)) return;
    const matched = shortcuts.some((parsed) => matchShortcut(event, parsed));
    if (!matched) return;
    handler(event);
  };

  const resolveTarget = (): Window | HTMLElement | null | undefined => {
    if (typeof target === "function") return target();
    if (target) return target;
    return typeof window === "undefined" ? null : window;
  };

  onMounted(() => {
    const element = resolveTarget();
    element?.addEventListener("keydown", listener, capture);
    onScopeDispose(() => element?.removeEventListener("keydown", listener, capture));
  });

  // When used outside a component setup (no current scope), nothing to clean
  // up automatically — callers may still attach manually, so only register
  // lazily inside `onMounted` above.
  if (!getCurrentScope()) {
    const element = resolveTarget();
    element?.addEventListener("keydown", listener, capture);
  }
}
