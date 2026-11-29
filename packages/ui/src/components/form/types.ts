import type { InjectionKey, Ref } from "vue";

/** Value type a form field may hold. */
export type FormFieldValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Date
  | FormFieldValue[]
  | { [key: string]: FormFieldValue };

/** Trigger mode for automatic field validation. */
export type FormValidateTrigger = "input" | "blur" | "none";

/** Props accepted by the `Form` component. */
export interface FormProps {
  /** Reactive model object holding field values, keyed by dot-separated paths. */
  model?: Record<string, unknown>;
  /** Validation rules keyed by field path. */
  rules?: FormRules;
  /** Automatic validation trigger: on input, on blur, or manual-only. */
  validateOn?: FormValidateTrigger;
  class?: string;
}

/** Context passed to custom validators. */
export interface FormValidatorContext {
  /** Dot-separated field path, e.g. `spec.replicas`. */
  path: string;
  /** The whole form model object. */
  model: Record<string, unknown>;
}

/** A single validation rule. The first failing rule produces the field error. */
export interface FormRule {
  /** Value must not be empty (undefined, null, empty string or empty array). */
  required?: boolean;
  /** Message shown when `required` fails; falls back to the rule `message`. */
  requiredMessage?: string;
  /** Minimum length for strings/arrays, or minimum value for numbers. */
  min?: number;
  /** Maximum length for strings/arrays, or maximum value for numbers. */
  max?: number;
  /** Exact length for strings/arrays. */
  len?: number;
  /** Regular expression the string value must match. */
  pattern?: RegExp;
  /** Value must be one of the entries. */
  enum?: unknown[];
  /** Shared message for min/max/len/pattern/enum failures. */
  message?: string;
  /**
   * Custom validator. Return an error message string, `true`/`undefined`
   * for success, or a Promise resolving to either.
   */
  validator?: (
    value: unknown,
    context: FormValidatorContext,
  ) => string | boolean | undefined | Promise<string | boolean | undefined>;
}

/** Rules keyed by dot-separated field paths. */
export type FormRules = Record<string, FormRule | FormRule[]>;

/** Map of field paths to their current error messages. */
export type FormErrors = Record<string, string>;

/** Validation result returned by `validate()`. */
export interface FormValidationResult {
  valid: boolean;
  errors: FormErrors;
}

/** Context provided by `Form` and consumed by `Field` and input controls. */
export interface FormValidationContext {
  model: Record<string, unknown> | undefined;
  rules: FormRules;
  errors: Ref<FormErrors>;
  validateOn: FormValidateTrigger;
  rulesFor: (path: string) => FormRule[];
  registerField: (path: string) => void;
  unregisterField: (path: string) => void;
  validateField: (path: string, trigger?: FormValidateTrigger) => Promise<string | undefined>;
  clearFieldError: (path: string) => void;
}

export const formValidationKey: InjectionKey<FormValidationContext> =
  Symbol("elysola-form-validation");

/** Read a value from a model object using a dot-separated path. */
export const getPathValue = (
  model: Record<string, unknown> | undefined,
  path: string,
): FormFieldValue => {
  if (!model) {
    return undefined;
  }
  let current: unknown = model;
  for (const segment of path.split(".")) {
    if (current === null || current === undefined || typeof current !== "object") {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current as FormFieldValue;
};
