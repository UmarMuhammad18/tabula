import { memo, type KeyboardEvent } from 'react';
import type { CellValue, Field } from '../types';
import { optionTone } from '../utils';

interface Props {
  field: Field;
  value: CellValue;
  onChange: (value: CellValue) => void;
  label: string;
  /** Spreadsheet-style: Enter moves to the cell below. */
  onEnter?: () => void;
  cellId?: string;
}

/** Grid cell input that adapts to the field type. */
export const CellEditor = memo(function CellEditor({ field, value, onChange, label, onEnter, cellId }: Props) {
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' && onEnter) {
      e.preventDefault();
      onEnter();
    }
  };
  const common = { 'aria-label': label, 'data-cell': cellId, onKeyDown };

  switch (field.type) {
    case 'checkbox':
      return (
        <div className="cell-check">
          <input {...common} className="tick" type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        </div>
      );
    case 'number':
      return (
        <input
          {...common}
          className="cell number"
          type="number"
          inputMode="decimal"
          value={value === null || value === '' ? '' : String(value)}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        />
      );
    case 'select': {
      const tone = optionTone(field, value);
      return (
        <div className="pill-wrap">
          <select {...common} className={`pill-select ${tone ? `tone-${tone}` : ''}`} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>
            <option value="">Choose…</option>
            {(field.options ?? []).map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
      );
    }
    case 'date':
      return <input {...common} className="cell" type="date" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />;
    default:
      return <input {...common} className="cell" type="text" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />;
  }
});
