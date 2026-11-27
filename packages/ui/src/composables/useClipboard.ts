import { type DeepReadonly, type Ref, getCurrentScope, onScopeDispose, readonly, ref } from "vue";

export interface UseClipboardOptions {
  /** Duration in milliseconds before `copied` resets to `false`. */
  copiedDuration?: number;
  /**
   * Custom write implementation. Defaults to `navigator.clipboard` with a
   * legacy `execCommand("copy")` fallback.
   */
  writeText?: (text: string) => Promise<void>;
}

export interface UseClipboardReturn {
  /** Whether the last copy operation is still within its feedback window. */
  copied: DeepReadonly<Ref<boolean>>;
  /** Error thrown by the last copy attempt, if any. */
  error: DeepReadonly<Ref<unknown>>;
  /** Copy text and toggle the `copied` feedback state. */
  copy: (text: string) => Promise<boolean>;
  /** Immediately clear the `copied` feedback state. */
  reset: () => void;
}

function writeWithLegacyFallback(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const succeeded = document.execCommand("copy");
      if (succeeded) resolve();
      else reject(new Error("execCommand('copy') returned false"));
    } catch (err) {
      reject(err);
    } finally {
      document.body.removeChild(textarea);
    }
  });
}

/**
 * Reactive clipboard copy helper with feedback state and legacy fallback.
 *
 * The feedback window is reset automatically when the owning component scope
 * is disposed.
 */
export function useClipboard(options: UseClipboardOptions = {}): UseClipboardReturn {
  const { copiedDuration = 2000, writeText } = options;

  const copied = ref(false);
  const error = ref<unknown>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const write = async (text: string): Promise<void> => {
    if (writeText) {
      await writeText(text);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    await writeWithLegacyFallback(text);
  };

  const copy = async (text: string): Promise<boolean> => {
    if (!text) return false;
    clearTimer();
    try {
      await write(text);
      copied.value = true;
      error.value = null;
      timer = setTimeout(() => {
        copied.value = false;
        timer = undefined;
      }, copiedDuration);
      return true;
    } catch (err) {
      copied.value = false;
      error.value = err;
      return false;
    }
  };

  const reset = () => {
    clearTimer();
    copied.value = false;
  };

  if (getCurrentScope()) {
    onScopeDispose(clearTimer);
  }

  return {
    copied: readonly(copied),
    error: readonly(error),
    copy,
    reset,
  };
}
