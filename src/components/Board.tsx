import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import type { Field, Row } from '../types';
import { actions } from '../store/tablesSlice';
import { useAppDispatch, useAppSelector } from '../store';
import { selectActiveTable, selectVisibleRows } from '../store/selectors';
import { asText, formatDate, optionTone } from '../utils';
import { EmptyState } from './EmptyState';
import { Highlight } from './Highlight';

const NONE = '__none__';

function display(field: Field, row: Row): string {
  const v = row.values[field.id];
  if (field.type === 'checkbox') return v ? 'Yes' : 'No';
  if (field.type === 'date') return formatDate(v);
  return asText(v);
}

/** Kanban view: records grouped into lanes by a single-select field. Drag a card to change its value. */
export function Board() {
  const dispatch = useAppDispatch();
  const table = useAppSelector(selectActiveTable);
  const rows = useAppSelector(selectVisibleRows);
  const { groupByFieldId, search } = useAppSelector((s) => s.tables);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overLane, setOverLane] = useState<string | null>(null);

  if (!table) return null;
  const selectFields = table.fields.filter((f) => f.type === 'select');
  const group = selectFields.find((f) => f.id === groupByFieldId) ?? selectFields[0];

  if (!group) {
    return (
      <div className="sheet">
        <EmptyState title="The board needs a single-select field" body="Lanes come from a field's options, like Status or Track. Add one with “Add field” and choose Single select." />
      </div>
    );
  }

  const titleField = table.fields.find((f) => f.type === 'text') ?? table.fields[0];
  const detailFields = table.fields.filter((f) => f.id !== group.id && f.id !== titleField.id).slice(0, 3);
  const lanes = [...(group.options ?? []), NONE];

  const moveTo = (rowId: string, lane: string) =>
    dispatch(actions.cellUpdated({ rowId, fieldId: group.id, value: lane === NONE ? null : lane }));

  return (
    <LayoutGroup>
      <div className="board" role="list" aria-label={`Records grouped by ${group.name}`}>
        {lanes.map((lane) => {
          const laneRows = rows.filter((r) => (r.values[group.id] || NONE) === lane);
          const tone = lane === NONE ? null : optionTone(group, lane);
          if (lane === NONE && laneRows.length === 0) return null;
          return (
            <section
              key={lane}
              role="listitem"
              className={`lane ${overLane === lane ? 'is-over' : ''}`}
              aria-label={lane === NONE ? `No ${group.name}` : lane}
              onDragOver={(e) => {
                if (!dragId) return;
                e.preventDefault();
                setOverLane(lane);
              }}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOverLane(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId) moveTo(dragId, lane);
                setDragId(null);
                setOverLane(null);
              }}
            >
              <header className="lane-head">
                {lane === NONE ? <span className="pill" style={{ background: 'var(--rule-soft)', color: 'var(--graphite-2)' }}>No {group.name.toLowerCase()}</span> : <span className={`pill tone-${tone}`}>{lane}</span>}
                <span className="count tnum">{laneRows.length}</span>
              </header>
              <div className="lane-cards">
                <AnimatePresence initial={false}>
                  {laneRows.map((row) => (
                    <motion.article
                      key={row.id}
                      layoutId={`card-${row.id}`}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                      className={`card-rec ${dragId === row.id ? 'is-dragging' : ''}`}
                    >
                      {/* Native drag lives on an inner element so it doesn't fight framer-motion's handlers. */}
                      <div
                        draggable
                        tabIndex={0}
                        aria-label={`${display(titleField, row) || 'Untitled'}. Use the arrow keys to move between lanes.`}
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', row.id);
                          setDragId(row.id);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setOverLane(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                          e.preventDefault();
                          const real = lanes.filter((l) => l !== NONE);
                          const at = real.indexOf(lane);
                          const next = real[Math.max(0, Math.min(real.length - 1, at + (e.key === 'ArrowRight' ? 1 : -1)))];
                          if (next && next !== lane) moveTo(row.id, next);
                        }}
                        style={{ outline: 'none' }}
                      >
                        <div className="title">
                          {display(titleField, row) ? <Highlight text={display(titleField, row)} query={search} /> : <span className="text-body-secondary fw-normal">Untitled</span>}
                        </div>
                        {detailFields.length > 0 && (
                          <dl>
                            {detailFields.map((f) => (
                              <div key={f.id} style={{ display: 'contents' }}>
                                <dt>{f.name}</dt>
                                <dd>{display(f, row) ? <Highlight text={display(f, row)} query={search} /> : '—'}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
                {laneRows.length === 0 && <div className="lane-empty">{dragId ? 'Drop here' : 'No records'}</div>}
              </div>
              {lane !== NONE && (
                <button type="button" className="lane-add" onClick={() => dispatch(actions.rowAdded({ [group.id]: lane }))}>
                  <i className="bi bi-plus-lg" />Add to {lane}
                </button>
              )}
            </section>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
