export type ApiReferenceSection = "props" | "events" | "slots" | "exposes";

export interface ApiReferenceRow {
  name: string;
  type?: string;
  default?: string;
  required?: boolean;
  description: string;
  version?: string;
  deprecated?: boolean;
}

export interface ApiReferenceProps {
  props?: ApiReferenceRow[];
  events?: ApiReferenceRow[];
  slots?: ApiReferenceRow[];
  exposes?: ApiReferenceRow[];
  defaultSection?: ApiReferenceSection;
  class?: string;
}
