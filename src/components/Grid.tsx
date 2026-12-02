import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CellValue } from '../types';
import { actions } from '../store/tablesSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { selectActiveTable, selectVisibleRows } from '../store/selectors';
import { CellEditor } from './CellEditor';
import { ColumnHeader } from './ColumnHeader';
import { EmptyState } from './EmptyState';

export function Grid() {
  const dispatch = useAppDispatch();
  const table = useAppSelector(selectActiveTable);
  const rows = useAppSelector(selectVisibleRows);
  const { search, recentRowId } = useAppSelector((s) => s.tables);
  const [scrolledX, setScrolledX] = useState(false);
  // Rows "ink in" once when a table first appears; later changes animate individually.
  const introDone = useRef(false);
  useEffect(() => {
    const t = setTimeout(() => (introDone.current = true), 900);
    return () => clearTimeout(t);
  }, [table?.id]);

  // Scroll the newest row into view and focus its first cell.
  useEffect(() => {
    if (!recentRowId) return;
    const el = document.querySelector<HTMLElement>(`[data-row="${recentRowId}"] [data-cell]`);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const t = setTimeout(() => dispatch(actions.recentRowCleared()), 1600);
    return () => clearTimeout(t);
  }, [recentRowId, dispatch]);

  const update = useCallback(
    (rowId: string, fieldId: string, value: CellValue) => dispatch(actions.cellUpdated({ rowId, fieldId, value })),
    [dispatch],
  );

  if (!table) return null;

  const focusBelow = (rowIndex: number, fieldId: string) => {
    const next = document.querySelector<HTMLElement>(`[data-cell="${rowIndex + 1}:${fieldId}"]`);
    if (next) next.focus();
    else dispatch(actions.rowAdded());
  };

  return (
    <div className="sheet">
      <div className={`sheet-scroll ${scrolledX ? 'scrolled-x' : ''}`} onScroll={(e) => setScrolledX(e.currentTarget.scrollLeft > 4)}>
        <table className="grid">
          <thead>
            <tr>
              <th className="num" scope="col"><span className="visually-hidden">Row</span></th>
              {table.fields.map((f, i) => (
                <th key={f.id} scope="col" className={i === 0 ? 'first' : undefined}>
                  <ColumnHeader field={f} canDelete={table.fields.length > 1} />
                </th>
              ))}
              <th className="actions" scope="col"><span className="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={true}>
              {rows.map((row, i) => (
                <motion.tr
                  key={row.id}
                  data-row={row.id}
                  className={row.id === recentRowId ? 'is-recent' : undefined}
                  layout="position"
                  initial={introDone.current ? { opacity: 0, y: -6 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: introDone.current ? 0 : Math.min(i, 12) * 0.035, duration: 0.28, ease: [0.2, 0.7, 0.2, 1] } }}
                  exit={{ opacity: 0, x: -12, transition: { duration: 0.18 } }}
                >
                  <td className="num tnum">{i + 1}</td>
                  {table.fields.map((f, c) => (
                    <td key={f.id} className={c === 0 ? 'first' : undefined}>
                      <CellEditor field={f} value={row.values[f.id] ?? null} onChange={(v) => update(row.id, f.id, v)} label={`${f.name}, row ${i + 1}`} cellId={`${i}:${f.id}`} onEnter={() => focusBelow(i, f.id)} />
                    </td>
                  ))}
                  <td className="actions">
                    <button type="button" className="btn btn-ghost btn-icon" aria-label={`Delete row ${i + 1}`} onClick={() => dispatch(actions.rowDeleted(row.id))}>
                      <i className="bi bi-trash3" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {rows.length === 0 && (
              <tr className="empty-row">
                <td colSpan={table.fields.length + 2}>
                  {search ? (
                    <EmptyState title={`Nothing matches “${search}”`} body="Try a different word, or clear the search to see every record." action={<button type="button" className="btn btn-quiet btn-sm" onClick={() => dispatch(actions.searchChanged(''))}>Clear search</button>} />
                  ) : (
                    <EmptyState title="This table is empty" body="Add your first record here, or switch to the form view to collect records from others." action={<button type="button" className="btn btn-ledger btn-sm" onClick={() => dispatch(actions.rowAdded())}><i className="bi bi-plus-lg me-1" />Add record</button>} />
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <button type="button" className="add-row border-top" onClick={() => dispatch(actions.rowAdded())}>
        <i className="bi bi-plus-lg" />Add record
      </button>
    </div>
  );
}
