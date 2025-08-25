import { useContext, createContext } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, BudgetAppDB } from '../services/database';

export const DbContext = createContext<BudgetAppDB>(db);

export function useDb() {
  return useContext(DbContext);
}

export function useLiveDbContext<T>(querier: (db: BudgetAppDB) => Promise<T> | T, deps?: any[]): T | undefined {
    const db = useDb();
    return useLiveQuery(() => querier(db), deps ? [...deps, db] : [db]);
}
