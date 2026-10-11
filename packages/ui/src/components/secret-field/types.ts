export interface SecretFieldProps {
  modelValue?: string;
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  revealable?: boolean;
  copyable?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  class?: string;
}
