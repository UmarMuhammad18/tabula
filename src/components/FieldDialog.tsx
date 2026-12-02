import { useEffect, useState } from 'react';
import type { FieldType } from '../types';
import { actions } from '../store/tablesSlice';
import { useAppDispatch } from '../store';
import { Dialog } from './Dialog';
import { FIELD_TYPES } from './fieldTypes';

export function FieldDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [type, setType] = useState<FieldType>('text');
  const [options, setOptions] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setType('text');
      setOptions('');
    }
  }, [open]);

  const submit = () => {
    const opts = options.split(',').map((o) => o.trim()).filter(Boolean);
    dispatch(actions.fieldAdded(name, type, opts));
    onClose();
  };

  return (
    <Dialog
      open={open}
      title="Add a field"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <button type="button" className="btn btn-quiet" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-ledger">Add field</button>
        </>
      }
    >
      <label className="form-label fw-semibold small" htmlFor="fieldName">Name</label>
      <input id="fieldName" className="form-control mb-3" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Email" />
      <span className="form-label fw-semibold small d-block">Type</span>
      <div className="type-grid mb-1" role="group" aria-label="Field type">
        {FIELD_TYPES.map((t) => (
          <button key={t.value} type="button" className="type-opt" aria-pressed={type === t.value} onClick={() => setType(t.value)}>
            <i className={`bi ${t.icon}`} />
            {t.label}
          </button>
        ))}
      </div>
      {type === 'select' && (
        <div className="mt-3">
          <label className="form-label fw-semibold small" htmlFor="fieldOptions">Options</label>
          <input id="fieldOptions" className="form-control" value={options} onChange={(e) => setOptions(e.target.value)} placeholder="Low, Medium, High" />
          <div className="form-text">Separate options with commas.</div>
        </div>
      )}
    </Dialog>
  );
}
