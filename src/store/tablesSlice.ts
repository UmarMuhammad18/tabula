import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CellValue, Field, FieldType, Row, SaveStatus, SortState, Table } from '../types';

export type View = 'grid' | 'board' | 'form';

export interface DeletedRow {
  tableId: string;
  row: Row;
  index: number;
}
import { emptyValueFor, uid } from '../utils';

export interface TablesState {
  tables: Table[];
  activeTableId: string | null;
  loading: boolean;
  saveStatus: SaveStatus;
  error: string | null;
  search: string;
  sort: SortState | null;
  view: View;
  /** Select field the board view groups by. */
  groupByFieldId: string | null;
  /** Last deleted row, kept so it can be undone. */
  lastDeleted: DeletedRow | null;
  /** Row just added, so the UI can draw attention to it. */
  recentRowId: string | null;
}

export const initialState: TablesState = {
  tables: [],
  activeTableId: null,
  loading: false,
  saveStatus: 'idle',
  error: null,
  search: '',
  sort: null,
  view: 'grid',
  groupByFieldId: null,
  lastDeleted: null,
  recentRowId: null,
};

const activeTable = (state: TablesState) =>
  state.tables.find((t) => t.id === state.activeTableId);

const tablesSlice = createSlice({
  name: 'tables',
  initialState,
  reducers: {
    // --- loading (driven by sagas) ---
    loadRequested(state) {
      state.loading = true;
      state.error = null;
    },
    loadSucceeded(state, action: PayloadAction<Table[]>) {
      state.loading = false;
      state.tables = action.payload;
      if (!state.tables.some((t) => t.id === state.activeTableId)) {
        state.activeTableId = state.tables[0]?.id ?? null;
      }
    },
    loadFailed(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    resetRequested(state) {
      state.loading = true;
    },

    // --- saving (driven by sagas) ---
    saveStarted(state) {
      state.saveStatus = 'saving';
    },
    saveSucceeded(state) {
      state.saveStatus = 'saved';
      state.error = null;
    },
    saveFailed(state, action: PayloadAction<string>) {
      state.saveStatus = 'error';
      state.error = action.payload;
    },
    errorDismissed(state) {
      state.error = null;
    },

    // --- UI ---
    tableSelected(state, action: PayloadAction<string>) {
      state.activeTableId = action.payload;
      state.search = '';
      state.sort = null;
      state.groupByFieldId = null;
      state.lastDeleted = null;
    },
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    sortToggled(state, action: PayloadAction<string>) {
      const fieldId = action.payload;
      if (state.sort?.fieldId !== fieldId) state.sort = { fieldId, direction: 'asc' };
      else if (state.sort.direction === 'asc') state.sort = { fieldId, direction: 'desc' };
      else state.sort = null;
    },
    viewChanged(state, action: PayloadAction<View>) {
      state.view = action.payload;
    },
    groupByChanged(state, action: PayloadAction<string | null>) {
      state.groupByFieldId = action.payload;
    },
    undoDismissed(state) {
      state.lastDeleted = null;
    },
    recentRowCleared(state) {
      state.recentRowId = null;
    },

    // --- data edits (each one triggers an autosave saga) ---
    tableAdded: {
      reducer(state, action: PayloadAction<{ id: string; name: string }>) {
        const nameId = uid('fld');
        state.tables.push({
          id: action.payload.id,
          name: action.payload.name,
          fields: [{ id: nameId, name: 'Name', type: 'text' }],
          rows: [],
        });
        state.activeTableId = action.payload.id;
        state.search = '';
        state.sort = null;
        state.groupByFieldId = null;
      },
      prepare(name: string) {
        return { payload: { id: uid('tbl'), name: name.trim() || 'Untitled table' } };
      },
    },
    tableRenamed(state, action: PayloadAction<{ tableId: string; name: string }>) {
      const table = state.tables.find((t) => t.id === action.payload.tableId);
      if (table && action.payload.name.trim()) table.name = action.payload.name.trim();
    },
    tableDeleted(state, action: PayloadAction<string>) {
      state.tables = state.tables.filter((t) => t.id !== action.payload);
      if (state.activeTableId === action.payload) state.activeTableId = state.tables[0]?.id ?? null;
    },
    fieldAdded: {
      reducer(state, action: PayloadAction<Field>) {
        const table = activeTable(state);
        if (!table) return;
        table.fields.push(action.payload);
        for (const row of table.rows) row.values[action.payload.id] = emptyValueFor(action.payload);
      },
      prepare(name: string, type: FieldType, options?: string[]) {
        const field: Field = { id: uid('fld'), name: name.trim() || 'Field', type };
        if (type === 'select') field.options = (options ?? []).filter(Boolean);
        return { payload: field };
      },
    },
    fieldRenamed(state, action: PayloadAction<{ fieldId: string; name: string }>) {
      const field = activeTable(state)?.fields.find((f) => f.id === action.payload.fieldId);
      if (field && action.payload.name.trim()) field.name = action.payload.name.trim();
    },
    fieldDeleted(state, action: PayloadAction<string>) {
      const table = activeTable(state);
      if (!table || table.fields.length <= 1) return; // always keep at least one field
      table.fields = table.fields.filter((f) => f.id !== action.payload);
      for (const row of table.rows) delete row.values[action.payload];
      if (state.sort?.fieldId === action.payload) state.sort = null;
      if (state.groupByFieldId === action.payload) state.groupByFieldId = null;
    },
    rowAdded: {
      reducer(state, action: PayloadAction<{ id: string; values?: Record<string, CellValue> }>) {
        const table = activeTable(state);
        if (!table) return;
        const values: Record<string, CellValue> = {};
        for (const f of table.fields) values[f.id] = action.payload.values?.[f.id] ?? emptyValueFor(f);
        table.rows.push({ id: action.payload.id, values });
        state.recentRowId = action.payload.id;
      },
      prepare(values?: Record<string, CellValue>) {
        return { payload: { id: uid('row'), values } };
      },
    },
    rowDeleted(state, action: PayloadAction<string>) {
      const table = activeTable(state);
      if (!table) return;
      const index = table.rows.findIndex((r) => r.id === action.payload);
      if (index === -1) return;
      const [row] = table.rows.splice(index, 1);
      state.lastDeleted = { tableId: table.id, row, index };
    },
    rowRestored(state) {
      const deleted = state.lastDeleted;
      if (!deleted) return;
      const table = state.tables.find((t) => t.id === deleted.tableId);
      if (table) table.rows.splice(Math.min(deleted.index, table.rows.length), 0, deleted.row);
      state.lastDeleted = null;
    },
    cellUpdated(state, action: PayloadAction<{ rowId: string; fieldId: string; value: CellValue }>) {
      const row = activeTable(state)?.rows.find((r) => r.id === action.payload.rowId);
      if (row) row.values[action.payload.fieldId] = action.payload.value;
    },
  },
});

export const actions = tablesSlice.actions;
export default tablesSlice.reducer;

/** Actions that change saved data and should trigger an autosave. */
export const persistedActionTypes = [
  actions.tableAdded,
  actions.tableRenamed,
  actions.tableDeleted,
  actions.fieldAdded,
  actions.fieldRenamed,
  actions.fieldDeleted,
  actions.rowAdded,
  actions.rowDeleted,
  actions.rowRestored,
  actions.cellUpdated,
].map((a) => a.type);
