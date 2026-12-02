import { describe, expect, it } from 'vitest';
import reducer, { actions, initialState, type TablesState } from './tablesSlice';
import { seedTables } from '../api/seed';
import { filterRows, sortRows } from '../utils';

const loaded = (): TablesState => reducer(initialState, actions.loadSucceeded(seedTables()));
const active = (s: TablesState) => s.tables.find((t) => t.id === s.activeTableId)!;

describe('tables slice', () => {
  it('selects the first table after loading', () => {
    const s = loaded();
    expect(s.loading).toBe(false);
    expect(s.activeTableId).toBe('tbl_hackathon');
  });

  it('adds a field and fills every existing row with an empty value', () => {
    const s = reducer(loaded(), actions.fieldAdded('Email', 'text'));
    const t = active(s);
    const field = t.fields.at(-1)!;
    expect(field.name).toBe('Email');
    expect(t.rows.every((r) => r.values[field.id] === '')).toBe(true);
  });

  it('keeps select options and drops empty ones', () => {
    const s = reducer(loaded(), actions.fieldAdded('Priority', 'select', ['Low', '', 'High']));
    expect(active(s).fields.at(-1)!.options).toEqual(['Low', 'High']);
  });

  it('adds a row with defaults and supports values from the form view', () => {
    let s = reducer(loaded(), actions.rowAdded());
    expect(active(s).rows).toHaveLength(5);
    s = reducer(s, actions.rowAdded({ fld_name: 'Zara' }));
    const row = active(s).rows.at(-1)!;
    expect(row.values.fld_name).toBe('Zara');
    expect(row.values.fld_paid).toBe(false);
  });

  it('updates a single cell', () => {
    const s = reducer(loaded(), actions.cellUpdated({ rowId: 'row_2', fieldId: 'fld_paid', value: true }));
    expect(active(s).rows.find((r) => r.id === 'row_2')!.values.fld_paid).toBe(true);
  });

  it('never deletes the last remaining field', () => {
    let s = reducer(initialState, actions.tableAdded('Solo'));
    const only = active(s).fields[0].id;
    s = reducer(s, actions.fieldDeleted(only));
    expect(active(s).fields).toHaveLength(1);
  });

  it('cycles sort asc -> desc -> off', () => {
    let s = reducer(loaded(), actions.sortToggled('fld_team'));
    expect(s.sort).toEqual({ fieldId: 'fld_team', direction: 'asc' });
    s = reducer(s, actions.sortToggled('fld_team'));
    expect(s.sort?.direction).toBe('desc');
    s = reducer(s, actions.sortToggled('fld_team'));
    expect(s.sort).toBeNull();
  });

  it('moves to another table when the active one is deleted', () => {
    const s = reducer(loaded(), actions.tableDeleted('tbl_hackathon'));
    expect(s.activeTableId).toBe('tbl_reading');
  });
});

describe('filter and sort helpers', () => {
  const t = seedTables()[0];

  it('filters case-insensitively across all fields', () => {
    expect(filterRows(t.rows, t.fields, 'cyber').map((r) => r.id)).toEqual(['row_1']);
  });

  it('sorts numbers and puts empty values last', () => {
    const rows = [...t.rows, { id: 'empty', values: { fld_team: null } }];
    const asc = sortRows(rows, t.fields, { fieldId: 'fld_team', direction: 'asc' });
    expect(asc.map((r) => r.values.fld_team)).toEqual([1, 2, 3, 4, null]);
  });
});

describe('undo delete', () => {
  it('restores a deleted row in its original position', () => {
    let s = reducer(loaded(), actions.rowDeleted('row_2'));
    expect(active(s).rows.map((r) => r.id)).toEqual(['row_1', 'row_3', 'row_4']);
    s = reducer(s, actions.rowRestored());
    expect(active(s).rows.map((r) => r.id)).toEqual(['row_1', 'row_2', 'row_3', 'row_4']);
    expect(s.lastDeleted).toBeNull();
  });

  it('remembers the newest row so the UI can highlight it', () => {
    const s = reducer(loaded(), actions.rowAdded());
    expect(s.recentRowId).toBe(active(s).rows.at(-1)!.id);
  });
});
