import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Field } from '../types';
import { actions } from '../store/tablesSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { typeIcon } from './fieldTypes';

export function ColumnHeader({ field, canDelete }: { field: Field; canDelete: boolean }) {
  const dispatch = useAppDispatch();
  const sort = useAppSelector((s) => s.tables.sort);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(field.name);
  const menuRef = useRef<HTMLDivElement>(null);
  const sorted = sort?.fieldId === field.id ? sort.direction : null;

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [menuOpen]);

  const commit = () => {
    if (name.trim()) dispatch(actions.fieldRenamed({ fieldId: field.id, name }));
    else setName(field.name);
    setRenaming(false);
  };

  return (
    <div className="col-head">
      {renaming ? (
        <input
          className="rename"
          autoFocus
          value={name}
          aria-label="Field name"
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') {
              setName(field.name);
              setRenaming(false);
            }
          }}
        />
      ) : (
        <button type="button" className={`sort-btn ${sorted ? 'is-sorted' : ''}`} onClick={() => dispatch(actions.sortToggled(field.id))} onDoubleClick={() => setRenaming(true)} title="Click to sort, double-click to rename">
          <i className={`bi ${typeIcon(field.type)}`} aria-hidden="true" />
          <span className={`label hl ${sorted ? 'is-on' : ''}`}>{field.name}</span>
          <AnimatePresence initial={false}>
            {sorted && (
              <motion.i key={sorted} className={`bi arrow ${sorted === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down'}`} initial={{ opacity: 0, y: sorted === 'asc' ? 4 : -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} />
            )}
          </AnimatePresence>
        </button>
      )}
      <div className="menu" ref={menuRef}>
        <button type="button" className="btn btn-ghost btn-icon" style={{ width: 26, height: 26 }} aria-label={`Options for ${field.name}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
          <i className="bi bi-three-dots" />
        </button>
        <AnimatePresence>
          {menuOpen && (
            <motion.div className="menu-pop" role="menu" initial={{ opacity: 0, y: -4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.14 }} style={{ transformOrigin: 'top right' }}>
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setRenaming(true); }}>
                <i className="bi bi-pencil" />Rename field
              </button>
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); if (sorted !== 'asc') dispatch(actions.sortToggled(field.id)); if (sorted === 'desc') dispatch(actions.sortToggled(field.id)); }}>
                <i className="bi bi-sort-up" />Sort A → Z
              </button>
              <button type="button" role="menuitem" className="danger" disabled={!canDelete} onClick={() => { setMenuOpen(false); dispatch(actions.fieldDeleted(field.id)); }}>
                <i className="bi bi-trash3" />Delete field
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
