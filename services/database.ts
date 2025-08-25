import Dexie, { type EntityTable } from 'dexie';
import { Transaction, Category, Budget } from '../types';
import { DEFAULT_CATEGORIES } from '../constants';

export interface ExportData {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
}

export class BudgetAppDB extends Dexie {
  transactions!: EntityTable<Transaction, 'id'>;
  categories!: EntityTable<Category, 'id'>;
  budgets!: EntityTable<Budget, 'id'>;

  constructor() {
    super('BudgetAppDB');
    (this as Dexie).version(1).stores({
      transactions: '++id, type, categoryId, date',
      categories: '++id, &name',
      budgets: '++id, &[month+categoryId], categoryId',
    });

    (this as Dexie).on('populate', this.populate);
  }

  populate = async () => {
    await this.categories.bulkAdd(DEFAULT_CATEGORIES as Category[]);
  }

  exportData = async (): Promise<ExportData> => {
    const transactions = await this.transactions.toArray();
    const categories = await this.categories.toArray();
    const budgets = await this.budgets.toArray();
    return JSON.parse(JSON.stringify({ transactions, categories, budgets }));
  }

  importData = async (data: ExportData): Promise<void> => {
    if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.categories) || !Array.isArray(data.budgets)) {
        throw new Error("Invalid import file format.");
    }

    await this.transaction('rw', this.transactions, this.categories, this.budgets, async () => {
        await Promise.all([
            this.transactions.clear(),
            this.categories.clear(),
            this.budgets.clear()
        ]);
        
        // When importing dates from JSON, they are strings, so we need to convert them back to Date objects.
        const transactionsWithDates = data.transactions.map(t => ({...t, date: new Date(t.date) }));
        
        await this.transactions.bulkAdd(transactionsWithDates);
        await this.categories.bulkAdd(data.categories);
        await this.budgets.bulkAdd(data.budgets);

        if (data.categories.length === 0) {
            await this.populate();
        }
    });
  }

  clearAllData = async (): Promise<void> => {
    await this.transaction('rw', this.transactions, this.categories, this.budgets, async () => {
        await Promise.all([
            this.transactions.clear(),
            this.categories.clear(),
            this.budgets.clear()
        ]);
        await this.populate();
    });
  }
}

export const db = new BudgetAppDB();
