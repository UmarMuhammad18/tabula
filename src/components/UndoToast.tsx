import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { actions } from '../store/tablesSlice';
import { useAppDispatch, useAppSelector } from '../store';

export function UndoToast() {
  const dispatch = useAppDispatch();
  const deleted = useAppSelector((s) => s.tables.lastDeleted);

  useEffect(() => {
    if (!deleted) return;
    const t = setTimeout(() => dispatch(actions.undoDismissed()), 6000);
    return () => clearTimeout(t);
  }, [deleted, dispatch]);

  return (
    <div className="toast-stack" aria-live="polite">
      <AnimatePresence>
        {deleted && (
          <motion.div key={deleted.row.id} className="toast-bar" initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ type: 'spring', stiffness: 500, damping: 34 }}>
            <i className="bi bi-trash3" aria-hidden="true" />
            Record deleted
            <button type="button" className="btn btn-sm fw-semibold" onClick={() => dispatch(actions.rowRestored())}>Undo</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
