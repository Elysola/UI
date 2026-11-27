export type DataTableDensity = "compact" | "default" | "relaxed";

export interface DataTableColumn {
  key: string;
  label: string;
  width?: string;
  align?: "left" | "center" | "right";
  slot?: boolean;
  sortable?: boolean;
  hideable?: boolean;
  /** Column width can be drag-resized by the user. */
  resizable?: boolean;
  /** Cell supports inline text editing on click. */
  editable?: boolean;
  /** Minimum width in pixels when resizing. Defaults to 48. */
  minWidth?: number;
}

export interface DataTableCellEdit {
  /** Key of the column being edited. */
  column: string;
  /** Result of the consumer's rowKey function for the edited row. */
  rowKey: string | number;
  /** The committed value after editing. */
  value: string;
  /** The original row object. */
  row: Record<string, unknown>;
}

export interface DataTableSort {
  key: string;
  direction: "asc" | "desc";
}
