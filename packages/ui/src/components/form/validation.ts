import type { FormFieldValue, FormRule, FormValidatorContext } from "./types";

const isEmptyValue = (value: FormFieldValue): boolean => {
  if (value === undefined || value === null) {
    return true;
  }
  if (typeof value === "string") {
    return value.trim() === "";
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  return false;
};

const valueLength = (value: FormFieldValue): number | undefined => {
  if (typeof value === "string" || Array.isArray(value)) {
    return value.length;
  }
  if (typeof value === "number") {
    return value;
  }
  return undefined;
};

/**
 * Validate a single value against one rule. Returns the failure message,
 * or `undefined` when the rule passes. Non-required rules are skipped for
 * empty values so optional fields stay valid until filled.
 */
const validateRule = async (
  value: FormFieldValue,
  rule: FormRule,
  context: FormValidatorContext,
): Promise<string | undefined> => {
  const empty = isEmptyValue(value);

  if (rule.required && empty) {
    return rule.requiredMessage ?? rule.message ?? `${context.path} is required`;
  }
  if (empty) {
    return undefined;
  }

  const failure = (): string => rule.message ?? `${context.path} is invalid`;

  const length = valueLength(value);
  if (rule.len !== undefined && length !== undefined && length !== rule.len) {
    return failure();
  }
  if (rule.min !== undefined && length !== undefined && length < rule.min) {
    return failure();
  }
  if (rule.max !== undefined && length !== undefined && length > rule.max) {
    return failure();
  }
  if (rule.pattern !== undefined && typeof value === "string" && !rule.pattern.test(value)) {
    return failure();
  }
  if (rule.enum !== undefined && !rule.enum.some((entry) => entry === value)) {
    return failure();
  }
  if (rule.validator !== undefined) {
    const outcome = await rule.validator(value, context);
    if (typeof outcome === "string") {
      return outcome;
    }
    if (outcome === false) {
      return failure();
    }
  }
  return undefined;
};

/** Normalize `FormRules` entries into a flat rule array. */
export const normalizeRules = (entry: FormRule | FormRule[] | undefined): FormRule[] => {
  if (!entry) {
    return [];
  }
  return Array.isArray(entry) ? entry : [entry];
};

/**
 * Validate a value against a list of rules in order, returning the first
 * failure message or `undefined` when every rule passes.
 */
export const validateValue = async (
  value: FormFieldValue,
  rules: FormRule[],
  context: FormValidatorContext,
): Promise<string | undefined> => {
  for (const rule of rules) {
    const message = await validateRule(value, rule, context);
    if (message !== undefined) {
      return message;
    }
  }
  return undefined;
};
