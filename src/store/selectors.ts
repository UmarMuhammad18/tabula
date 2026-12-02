import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';
import { filterRows, sortRows } from '../utils';

export const selectState = (s: RootState) => s.tables;

export const selectActiveTable = createSelector(selectState, (s) =>
  s.tables.find((t) => t.id === s.activeTableId) ?? null,
);

export const selectVisibleRows = createSelector(
  selectActiveTable,
  (s: RootState) => s.tables.search,
  (s: RootState) => s.tables.sort,
  (table, search, sort) =>
    table ? sortRows(filterRows(table.rows, table.fields, search), table.fields, sort) : [],
);
