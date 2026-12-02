import { describe, expect, it, vi } from 'vitest';
import { makeStore } from './index';
import { actions } from './tablesSlice';
import { seedTables } from '../api/seed';
import type { Api } from '../api/mockApi';

const fakeApi = (overrides: Partial<Api> = {}): Api => ({
  fetchTables: vi.fn(async () => seedTables()),
  saveTables: vi.fn(async () => {}),
  reset: vi.fn(async () => seedTables()),
  ...overrides,
});

const flush = () => new Promise((r) => setTimeout(r, 0));

describe('sagas', () => {
  it('loads tables through the API', async () => {
    const api = fakeApi();
    const store = makeStore(api);
    store.dispatch(actions.loadRequested());
    await flush();
    expect(api.fetchTables).toHaveBeenCalledOnce();
    expect(store.getState().tables.tables).toHaveLength(2);
  });

  it('reports load errors', async () => {
    const store = makeStore(fakeApi({ fetchTables: vi.fn(async () => { throw new Error('Server down'); }) }));
    store.dispatch(actions.loadRequested());
    await flush();
    expect(store.getState().tables.error).toBe('Server down');
  });

  it('debounces autosave into a single call after a burst of edits', async () => {
    vi.useFakeTimers();
    const api = fakeApi();
    const store = makeStore(api);
    store.dispatch(actions.loadSucceeded(seedTables()));
    store.dispatch(actions.cellUpdated({ rowId: 'row_1', fieldId: 'fld_name', value: 'A' }));
    store.dispatch(actions.cellUpdated({ rowId: 'row_1', fieldId: 'fld_name', value: 'Ab' }));
    store.dispatch(actions.rowAdded());
    await vi.advanceTimersByTimeAsync(700);
    expect(api.saveTables).toHaveBeenCalledOnce();
    expect(store.getState().tables.saveStatus).toBe('saved');
    vi.useRealTimers();
  });

  it('marks the save as failed when the API throws', async () => {
    vi.useFakeTimers();
    const store = makeStore(fakeApi({ saveTables: vi.fn(async () => { throw new Error('Quota exceeded'); }) }));
    store.dispatch(actions.loadSucceeded(seedTables()));
    store.dispatch(actions.rowAdded());
    await vi.advanceTimersByTimeAsync(700);
    expect(store.getState().tables.saveStatus).toBe('error');
    expect(store.getState().tables.error).toBe('Quota exceeded');
    vi.useRealTimers();
  });
});
