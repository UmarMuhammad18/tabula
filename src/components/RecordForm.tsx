import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CellValue, Field, Table } from '../types';
import { actions } from '../store/tablesSlice';
import { useAppDispatch } from '../store';
import { emptyValueFor, optionTone } from '../utils';

const blank = (table: Table) =>
  Object.fromEntries(table.fields.map((f) => [f.id, emptyValueFor(f)])) as Record<string, CellValue>;

function FormField({ field, value, onChange }: { field: Field; value: CellValue; onChange: (v: CellValue) => void }) {
  const id = `form-${field.id}`;
  switch (field.type) {
    case 'select':
      return (
        <fieldset className="mb-4">
          <legend className="form-label" style={{ fontSize: '0.875rem' }}>{field.name}</legend>
          <div className="chip-row">
            {(field.options ?? []).map((o) => {
              const on = value === o;
              return (
                <button key={o} type="button" aria-pressed={on} className={`chip ${on ? `tone-${optionTone(field, o)}` : ''}`} onClick={() => onChange(on ? null : o)}>
                  {on && <i className="bi bi-check2 me-1" />}
                  {o}
                </button>
              );
            })}
          </div>
        </fieldset>
      );
    case 'checkbox':
      return (
        <div className="mb-4 d-flex align-items-center gap-2">
          <input id={id} className="tick" type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <label htmlFor={id} className="form-label mb-0">{field.name}</label>
        </div>
      );
    default:
      return (
        <div className="mb-4">
          <label className="form-label" htmlFor={id}>{field.name}</label>
          <input
            id={id}
            className="form-control"
            type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
            value={value == null ? '' : String(value)}
            onChange={(e) => onChange(field.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value || null)}
          />
        </div>
      );
  }
}

/** The form view: what you'd share with people to collect records. Submitting adds a row. */
export function RecordForm({ table }: { table: Table }) {
  const dispatch = useAppDispatch();
  const [values, setValues] = useState(() => blank(table));
  const [done, setDone] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(actions.rowAdded(values));
    dispatch(actions.recentRowCleared());
    setValues(blank(table));
    setDone(true);
  };

  return (
    <div className="form-sheet">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="done" className="done" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
              <motion.circle cx="32" cy="32" r="29" fill="var(--ledger-tint)" stroke="var(--ledger)" strokeWidth="2" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }} style={{ transformOrigin: 'center' }} />
              <path className="check-draw" d="M20 33l8 8 16-17" fill="none" stroke="var(--ledger)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2>Record added</h2>
            <p className="text-body-secondary mb-4">It's now in “{table.name}”. Switch to the grid to see it.</p>
            <div className="d-flex gap-2 justify-content-center">
              <button type="button" className="btn btn-ledger" onClick={() => setDone(false)}>Add another</button>
              <button type="button" className="btn btn-quiet" onClick={() => dispatch(actions.viewChanged('grid'))}>View in grid</button>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="head">
              <h2>{table.name}</h2>
              <p className="text-body-secondary mb-0">Fill this in to add a record. This is the view you'd share with people.</p>
            </div>
            <div className="body">
              {table.fields.map((f) => (
                <FormField key={f.id} field={f} value={values[f.id] ?? null} onChange={(v) => setValues((p) => ({ ...p, [f.id]: v }))} />
              ))}
              <button type="submit" className="btn btn-ledger w-100 py-2">Add record</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
