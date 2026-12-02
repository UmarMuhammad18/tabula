import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { actions, type View } from '../store/tablesSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { selectActiveTable } from '../store/selectors';
import { ConfirmDialog } from './ConfirmDialog';

const VIEWS: { value: View; label: string; icon: string }[] = [
  { value: 'grid', label: 'Grid', icon: 'bi-grid-3x3' },
  { value: 'board', label: 'Board', icon: 'bi-kanban' },
  { value: 'form', label: 'Form', icon: 'bi-ui-checks' },
];

function SavePill() {
  const status = useAppSelector((s) => s.tables.saveStatus);
  const text = { idle: 'Up to date', saving: 'Saving…', saved: 'Saved', error: 'Not saved' }[status];
  return (
    <span className={`save-pill ${status}`} role="status" aria-live="polite">
      <span className="dot" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={status} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.15 }}>
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Header() {
  const dispatch = useAppDispatch();
  const table = useAppSelector(selectActiveTable);
  const view = useAppSelector((s) => s.tables.view);
  const [title, setTitle] = useState(table?.name ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => setTitle(table?.name ?? ''), [table?.id, table?.name]);
  if (!table) return null;

  const commitTitle = () => {
    if (title.trim() && title.trim() !== table.name) dispatch(actions.tableRenamed({ tableId: table.id, name: title }));
    else setTitle(table.name);
  };

  return (
    <header className="page-head">
      <input
        className="title-input"
        value={title}
        aria-label="Table name"
        onChange={(e) => setTitle(e.target.value)}
        onBlur={commitTitle}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            setTitle(table.name);
            e.currentTarget.blur();
          }
        }}
      />
      <SavePill />
      <div className="d-flex align-items-center gap-2 ms-auto">
        <div className="segmented" role="group" aria-label="View">
          {VIEWS.map((v) => (
            <button key={v.value} type="button" aria-pressed={view === v.value} onClick={() => dispatch(actions.viewChanged(v.value))}>
              {view === v.value && <motion.span layoutId="view-thumb" className="thumb" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <i className={`bi ${v.icon}`} aria-hidden="true" />
              {v.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-ghost btn-icon" aria-label="Delete table" title="Delete table" onClick={() => setConfirmDelete(true)}>
          <i className="bi bi-trash3" />
        </button>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        title={`Delete “${table.name}”?`}
        message={`This deletes the table and its ${table.rows.length} records. You can't undo this.`}
        confirmLabel="Delete table"
        onConfirm={() => dispatch(actions.tableDeleted(table.id))}
        onClose={() => setConfirmDelete(false)}
      />
    </header>
  );
}
