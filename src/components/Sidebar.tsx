import { useState } from 'react';
import { motion } from 'framer-motion';
import { actions } from '../store/tablesSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { Logo } from './Logo';
import { ConfirmDialog } from './ConfirmDialog';
import type { Theme } from '../theme';

export function Sidebar({ theme, onToggleTheme, onOpenHelp }: { theme: Theme; onToggleTheme: () => void; onOpenHelp: () => void }) {
  const dispatch = useAppDispatch();
  const { tables, activeTableId } = useAppSelector((s) => s.tables);
  const [name, setName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(actions.tableAdded(name));
    setName('');
  };

  return (
    <aside className="sidebar bg-body">
      <div className="brand">
        <Logo />
        <span className="brand-name">Tabula</span>
      </div>

      <nav aria-label="Tables">
        <div className="side-heading">Your tables</div>
        <ul className="list-unstyled mb-2 d-flex flex-column gap-1">
          {tables.map((t) => {
            const active = t.id === activeTableId;
            return (
              <li key={t.id}>
                <button type="button" className={`table-link ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => dispatch(actions.tableSelected(t.id))}>
                  <i className={`bi ${active ? 'bi-journal-text' : 'bi-journal'}`} aria-hidden="true" />
                  <span className={`text-truncate hl ${active ? 'is-on' : ''}`}>{t.name}</span>
                  <motion.span key={t.rows.length} className="count tnum" initial={{ y: -4, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                    {t.rows.length}
                  </motion.span>
                </button>
              </li>
            );
          })}
        </ul>
        <form onSubmit={create} className="new-table">
          <input placeholder="New table" aria-label="New table name" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn btn-ghost btn-icon" type="submit" aria-label="Create table">
            <i className="bi bi-plus-lg" />
          </button>
        </form>
      </nav>

      <div className="side-foot">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)}>
          <i className="bi bi-arrow-counterclockwise me-1" />
          Reset sample data
        </button>
        <div className="d-flex gap-1">
        <button type="button" className="btn btn-ghost btn-icon" onClick={onOpenHelp} aria-label="How to use Tabula" title="How to use Tabula">
          <i className="bi bi-question-circle" />
        </button>
        <button type="button" className="btn btn-ghost btn-icon" onClick={onToggleTheme} aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
          <motion.i key={theme} className={`bi ${theme === 'light' ? 'bi-moon-stars' : 'bi-sun'}`} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.3 }} />
        </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset sample data?"
        message="Your tables will be replaced with the original sample tables. Changes you've made will be lost."
        confirmLabel="Reset data"
        onConfirm={() => dispatch(actions.resetRequested())}
        onClose={() => setConfirmReset(false)}
      />
    </aside>
  );
}
