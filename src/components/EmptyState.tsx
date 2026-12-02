import type { ReactNode } from 'react';

/** A blank ledger page with a single highlighter mark: an invitation to start. */
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <svg width="88" height="68" viewBox="0 0 88 68" aria-hidden="true">
        <rect x="6" y="6" width="76" height="56" rx="7" fill="var(--sheet-raised)" stroke="var(--rule)" strokeWidth="1.5" />
        <path d="M6 22h76M6 38h76M30 6v56" stroke="var(--rule)" strokeWidth="1.2" />
        <path d="M37 31c10-2 26-2.4 37-1" stroke="var(--highlighter)" strokeWidth="7" strokeLinecap="round" opacity=".8" />
      </svg>
      <h2>{title}</h2>
      <p className="mx-auto mb-3" style={{ maxWidth: '42ch' }}>{body}</p>
      {action}
    </div>
  );
}
