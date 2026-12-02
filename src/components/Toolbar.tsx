import { useEffect, useRef, useState } from 'react';
import { actions } from '../store/tablesSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { selectActiveTable, selectVisibleRows } from '../store/selectors';
import { FieldDialog } from './FieldDialog';

export function Toolbar() {
  const dispatch = useAppDispatch();
  const table = useAppSelector(selectActiveTable);
  const visible = useAppSelector(selectVisibleRows).length;
  const { search, view, groupByFieldId } = useAppSelector((s) => s.tables);
  const [showField, setShowField] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere to jump to search, like most data tools.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!table || view === 'form') return null;
  const selectFields = table.fields.filter((f) => f.type === 'select');
  const groupId = groupByFieldId ?? selectFields[0]?.id ?? '';

  return (
    <div className="toolbar">
      <label className="search">
        <i className="bi bi-search text-body-secondary" aria-hidden="true" />
        <input ref={searchRef} placeholder="Search records" aria-label="Search records" value={search} onChange={(e) => dispatch(actions.searchChanged(e.target.value))} onKeyDown={(e) => e.key === 'Escape' && dispatch(actions.searchChanged(''))} />
        {search ? (
          <button type="button" className="btn btn-ghost btn-icon" style={{ width: 24, height: 24 }} aria-label="Clear search" onClick={() => dispatch(actions.searchChanged(''))}>
            <i className="bi bi-x" />
          </button>
        ) : (
          <span className="kbd" aria-hidden="true">/</span>
        )}
      </label>
      <span className="meta tnum">
        {search ? `${visible} of ${table.rows.length} records` : `${table.rows.length} ${table.rows.length === 1 ? 'record' : 'records'}`}
      </span>

      {view === 'board' && selectFields.length > 0 && (
        <label className="d-flex align-items-center gap-2 meta ms-2">
          Group by
          <select className="form-select form-select-sm" value={groupId} onChange={(e) => dispatch(actions.groupByChanged(e.target.value))}>
            {selectFields.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </label>
      )}

      <div className="ms-auto d-flex gap-2">
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setShowField(true)}>
          <i className="bi bi-plus me-1" />Add field
        </button>
        <button type="button" className="btn btn-ledger btn-sm" onClick={() => dispatch(actions.rowAdded())}>
          <i className="bi bi-plus-lg me-1" />Add record
        </button>
      </div>
      <FieldDialog open={showField} onClose={() => setShowField(false)} />
    </div>
  );
}
