import { Dialog } from './Dialog';

const TIPS: { icon: string; title: string; body: React.ReactNode }[] = [
  { icon: 'bi-grid-3x3', title: 'Edit in the grid', body: <>Click any cell to type. <span className="kbd">Enter</span> moves down a row; the last row adds a new record.</> },
  { icon: 'bi-arrow-down-up', title: 'Sort and rename columns', body: <>Click a column name to sort it. Double-click it, or use the <i className="bi bi-three-dots" aria-label="options" /> menu, to rename or delete it.</> },
  { icon: 'bi-kanban', title: 'Drag cards on the board', body: <>Board groups records by an option field like Track. Drag a card to another lane to change it.</> },
  { icon: 'bi-ui-checks', title: 'Collect records with a form', body: <>Form is the page you'd share with people. Each submission becomes a new row.</> },
  { icon: 'bi-search', title: 'Find anything', body: <>Press <span className="kbd">/</span> to search every field. Deleted a record by mistake? Click Undo.</> },
];

/** First-visit guide; reopen it any time from the ? button in the sidebar. */
export function HowTo({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      title="How to use Tabula"
      onClose={onClose}
      onSubmit={onClose}
      footer={<button type="submit" className="btn btn-ledger btn-sm px-3" autoFocus>Start editing</button>}
    >
      <p className="text-body-secondary mb-3" style={{ fontSize: '0.9rem' }}>
        Tabula is a small spreadsheet database. Everything saves automatically in your browser.
      </p>
      <ul className="howto">
        {TIPS.map((t) => (
          <li key={t.title}>
            <span className="howto-icon" aria-hidden="true"><i className={`bi ${t.icon}`} /></span>
            <div>
              <strong>{t.title}</strong>
              <p>{t.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
