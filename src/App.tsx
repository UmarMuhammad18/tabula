import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { actions } from './store/tablesSlice';
import { useAppDispatch, useAppSelector } from './store';
import { selectActiveTable } from './store/selectors';
import { useTheme } from './theme';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { Grid } from './components/Grid';
import { Board } from './components/Board';
import { RecordForm } from './components/RecordForm';
import { UndoToast } from './components/UndoToast';
import { Skeleton } from './components/Skeleton';
import { Splash } from './components/Splash';

// Long enough for the logo animation to finish; skipped for reduced motion.
const SPLASH_MS = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 300 : 1700;
import { EmptyState } from './components/EmptyState';

export default function App() {
  const dispatch = useAppDispatch();
  const { theme, toggle } = useTheme();
  const { loading, error, view } = useAppSelector((s) => s.tables);
  const table = useAppSelector(selectActiveTable);

  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    dispatch(actions.loadRequested());
    const t = setTimeout(() => setSplashDone(true), SPLASH_MS);
    return () => clearTimeout(t);
  }, [dispatch]);

  const showSplash = !splashDone || loading;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Sidebar theme={theme} onToggleTheme={toggle} />
        <main className="main">
          <AnimatePresence>
            {error && (
              <motion.div className="alert-bar" role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <i className="bi bi-exclamation-circle" />
                <span className="me-auto">{error}</span>
                <button type="button" className="btn-close btn-sm" aria-label="Dismiss" onClick={() => dispatch(actions.errorDismissed())} />
              </motion.div>
            )}
          </AnimatePresence>
          {loading ? (
            <Skeleton />
          ) : table ? (
            <>
              <Header />
              <Toolbar />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`${table.id}-${view}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
                  {view === 'grid' && <Grid />}
                  {view === 'board' && <Board />}
                  {view === 'form' && <RecordForm table={table} />}
                </motion.div>
              </AnimatePresence>
            </>
          ) : (
            <div className="sheet mt-5">
              <EmptyState title="No tables yet" body="Name a table in the sidebar to start your first ledger." />
            </div>
          )}
        </main>
        <UndoToast />
        <AnimatePresence>{showSplash && <Splash key="splash" />}</AnimatePresence>
      </div>
    </MotionConfig>
  );
}
