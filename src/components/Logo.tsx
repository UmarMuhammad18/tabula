/** A ledger grid with a highlighter stroke across it. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="3" y="5" width="26" height="22" rx="4" fill="var(--sheet)" stroke="var(--graphite)" strokeWidth="1.8" />
      <path d="M3 12h26M3 19h26M12 5v22" stroke="var(--graphite)" strokeWidth="1.4" opacity=".55" />
      <path d="M6.5 16.2c5.5-1.4 13.2-1.7 19.4-.6" stroke="var(--highlighter)" strokeWidth="5" strokeLinecap="round" opacity=".85" />
    </svg>
  );
}
