export type FieldType = 'text' | 'number' | 'checkbox' | 'select' | 'date';

export interface Field {
  id: string;
  name: string;
  type: FieldType;
  /** Only used by `select` fields. */
  options?: string[];
}

export type CellValue = string | number | boolean | null;

export interface Row {
  id: string;
  values: Record<string, CellValue>;
}

export interface Table {
  id: string;
  name: string;
  fields: Field[];
  rows: Row[];
}

export interface SortState {
  fieldId: string;
  direction: 'asc' | 'desc';
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';
