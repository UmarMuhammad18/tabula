import { motion } from 'framer-motion';

/**
 * Opening screen: the ledger logo draws itself (frame, then rules), a highlighter
 * swipes across it, and the wordmark settles in. Then the whole thing lifts away.
 */
export function Splash() {
  return (
    <motion.div
      className="splash"
      role="status"
      aria-label="Loading Tabula"
      exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
    >
      <motion.div className="splash-inner" exit={{ scale: 0.92, y: -8, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}>
        <svg className="splash-logo" width="112" height="112" viewBox="0 0 32 32" aria-hidden="true">
          <rect className="s-frame" x="3" y="5" width="26" height="22" rx="4" pathLength={100} />
          <path className="s-rule s-r1" d="M3 12h26" pathLength={100} />
          <path className="s-rule s-r2" d="M3 19h26" pathLength={100} />
          <path className="s-rule s-r3" d="M12 5v22" pathLength={100} />
          <path className="s-hl" d="M6.5 16.2c5.5-1.4 13.2-1.7 19.4-.6" pathLength={100} />
        </svg>
        <div className="splash-word" aria-hidden="true">
          {'Tabula'.split('').map((ch, i) => (
            <span key={i} style={{ animationDelay: `${0.95 + i * 0.045}s` }}>{ch}</span>
          ))}
        </div>
        <div className="splash-bar" aria-hidden="true"><span /></div>
      </motion.div>
    </motion.div>
  );
}
