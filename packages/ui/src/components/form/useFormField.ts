import { inject, onBeforeUnmount, onMounted, watch } from "vue";
import type { FormErrors, FormFieldValue, FormRule } from "./types";
import { formValidationKey, getPathValue } from "./types";

export interface UseFormFieldOptions {
  /** Dot-separated field path; `undefined` disables form binding. */
  path: () => string | undefined;
}

export interface UseFormFieldReturn {
  /** Whether the field is bound to a parent `Form`. */
  bound: () => boolean;
  /** Current error message from the form context, if any. */
  error: () => string | undefined;
  /** Whether any rule for this path marks it required. */
  required: () => boolean;
  /** Rules registered for this path. */
  rules: () => FormRule[];
  /** Trigger validation of this field manually. */
  validate: () => Promise<string | undefined>;
  /** Notify the form that the control lost focus. */
  notifyBlur: () => void;
  /** Clear the error for this field. */
  clearError: () => void;
}

/**
 * Bind a control or field wrapper to the enclosing `Form`'s validation
 * context. Handles registration, input/blur triggers and error lookup.
 * Standalone usage without a parent `Form` is a no-op.
 */
export const useFormField = (options: UseFormFieldOptions): UseFormFieldReturn => {
  const context = inject(formValidationKey, undefined);

  const pathOf = (): string | undefined => options.path();
  const rulesOf = (): FormRule[] => {
    const path = pathOf();
    return context && path ? context.rulesFor(path) : [];
  };
  const errorOf = (): string | undefined => {
    const path = pathOf();
    return context && path ? context.errors.value[path] : undefined;
  };

  const validateNow = async (trigger: "input" | "blur"): Promise<void> => {
    const path = pathOf();
    if (!context || !path || context.validateOn !== trigger) {
      return;
    }
    if (context.rulesFor(path).length === 0) {
      return;
    }
    await context.validateField(path, trigger);
  };

  onMounted(() => {
    const path = pathOf();
    if (context && path) {
      context.registerField(path);
    }
  });

  onBeforeUnmount(() => {
    const path = pathOf();
    if (context && path) {
      context.unregisterField(path);
    }
  });

  watch(
    () => {
      const path = pathOf();
      if (!context?.model || !path) {
        return undefined;
      }
      return getPathValue(context.model, path) as FormFieldValue;
    },
    () => {
      void validateNow("input");
    },
    { deep: true },
  );

  return {
    bound: () => Boolean(context && pathOf()),
    error: errorOf,
    required: () => rulesOf().some((rule) => rule.required === true),
    rules: rulesOf,
    validate: async () => {
      const path = pathOf();
      return context && path ? context.validateField(path) : undefined;
    },
    notifyBlur: () => {
      void validateNow("blur");
    },
    clearError: () => {
      const path = pathOf();
      if (context && path) {
        context.clearFieldError(path);
      }
    },
  };
};

export type { FormErrors };
