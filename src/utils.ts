import type { CellValue, Field, Row, SortState } from './types';

export const uid = (prefix = 'id'): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;

export const emptyValueFor = (field: Field): CellValue => {
  switch (field.type) {
    case 'checkbox':
      return false;
    case 'number':
      return null;
    default:
      return '';
  }
};

export const asText = (value: CellValue): string =>
  value === null || value === undefined ? '' : String(value);

/** Keep rows whose cells contain the search text (case-insensitive). */
export const filterRows = (rows: Row[], fields: Field[], query: string): Row[] => {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((row) =>
    fields.some((f) => asText(row.values[f.id]).toLowerCase().includes(q)),
  );
};

/** Sort rows by one field; empty values always go last. */
export const sortRows = (rows: Row[], fields: Field[], sort: SortState | null): Row[] => {
  if (!sort) return rows;
  const field = fields.find((f) => f.id === sort.fieldId);
  if (!field) return rows;
  const dir = sort.direction === 'asc' ? 1 : -1;

  return [...rows].sort((a, b) => {
    const va = a.values[field.id];
    const vb = b.values[field.id];
    const aEmpty = va === null || va === '' || va === undefined;
    const bEmpty = vb === null || vb === '' || vb === undefined;
    if (aEmpty && bEmpty) return 0;
    if (aEmpty) return 1;
    if (bEmpty) return -1;
    if (field.type === 'number' || field.type === 'checkbox') return (Number(va) - Number(vb)) * dir;
    return asText(va).localeCompare(asText(vb), undefined, { numeric: true }) * dir;
  });
};

/** Each select option gets a stable colour based on its position. */
export const OPTION_TONES = ['sage', 'sky', 'apricot', 'lilac', 'sand', 'rose'] as const;
export const optionTone = (field: Field, value: CellValue): string | null => {
  const i = (field.options ?? []).indexOf(asText(value));
  return i === -1 ? null : OPTION_TONES[i % OPTION_TONES.length];
};

export const formatDate = (value: CellValue): string => {
  const text = asText(value);
  if (!text) return '';
  const d = new Date(`${text}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? text
    : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};
