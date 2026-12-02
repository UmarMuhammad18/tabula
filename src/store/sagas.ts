import { all, call, debounce, put, select, takeLatest } from 'redux-saga/effects';
import { api as defaultApi, type Api } from '../api/mockApi';
import type { Table } from '../types';
import { actions, persistedActionTypes } from './tablesSlice';
import type { RootState } from './index';

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.');

export function* loadTables(api: Api) {
  try {
    const tables: Table[] = yield call(api.fetchTables);
    yield put(actions.loadSucceeded(tables));
  } catch (e) {
    yield put(actions.loadFailed(errorMessage(e)));
  }
}

export function* resetTables(api: Api) {
  try {
    const tables: Table[] = yield call(api.reset);
    yield put(actions.loadSucceeded(tables));
  } catch (e) {
    yield put(actions.loadFailed(errorMessage(e)));
  }
}

/** Autosave: runs once the user pauses editing for SAVE_DEBOUNCE_MS. */
export function* saveTables(api: Api) {
  yield put(actions.saveStarted());
  try {
    const tables: Table[] = yield select((s: RootState) => s.tables.tables);
    yield call(api.saveTables, tables);
    yield put(actions.saveSucceeded());
  } catch (e) {
    yield put(actions.saveFailed(errorMessage(e)));
  }
}

export const SAVE_DEBOUNCE_MS = 600;

export function* rootSaga(api: Api = defaultApi) {
  yield all([
    takeLatest(actions.loadRequested.type, loadTables, api),
    takeLatest(actions.resetRequested.type, resetTables, api),
    debounce(SAVE_DEBOUNCE_MS, persistedActionTypes, saveTables, api),
  ]);
}
