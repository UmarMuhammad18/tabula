import type { Table } from '../types';
import { seedTables } from './seed';

/**
 * A tiny fake backend. It stores tables in localStorage and adds a short delay
 * so the app behaves like it is talking to a real server. Swap these two
 * functions for real `fetch` calls and the rest of the app does not change.
 */
const STORAGE_KEY = 'tabula:tables';
const LATENCY_MS = 350;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const readStorage = (): Table[] | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Table[]) : null;
  } catch {
    return null;
  }
};

/** Synchronous write, used when the page is closing. */
export const persistNow = (tables: Table[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tables));
  } catch {
    /* ignore */
  }
};

export const api = {
  async fetchTables(): Promise<Table[]> {
    await wait(LATENCY_MS);
    return readStorage() ?? seedTables();
  },

  async saveTables(tables: Table[]): Promise<void> {
    await wait(LATENCY_MS);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tables));
    } catch {
      throw new Error('Could not save your changes (storage unavailable).');
    }
  },

  async reset(): Promise<Table[]> {
    await wait(LATENCY_MS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    return seedTables();
  },
};

export type Api = typeof api;
