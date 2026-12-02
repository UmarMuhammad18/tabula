/** Placeholder ledger shown while tables load. */
export function Skeleton() {
  const widths = [62, 48, 70, 40, 55];
  return (
    <div aria-busy="true" aria-label="Loading your tables">
      <div className="page-head">
        <div className="skeleton" style={{ width: 240, height: 28 }} />
      </div>
      <div className="sheet p-3">
        {widths.map((w, i) => (
          <div key={i} className="d-flex gap-4 py-3 border-bottom" style={{ borderColor: 'var(--rule-soft)' }}>
            <div className="skeleton" style={{ width: 18 }} />
            <div className="skeleton" style={{ width: `${w}%` }} />
            <div className="skeleton" style={{ width: '18%' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
