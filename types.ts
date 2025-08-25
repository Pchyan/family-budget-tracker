
export interface Transaction {
  id?: number;
  amount: number;
  type: 'income' | 'expense';
  categoryId: number;
  description: string;
  date: Date;
}

export interface Category {
  id?: number;
  name: string;
  icon: string; 
}

export interface Budget {
  id?: number;
  categoryId: number;
  amount: number;
  month: string; // YYYY-MM format
}

export enum Page {
  Dashboard = '總覽',
  Transactions = '交易',
  Budgets = '預算',
  Analysis = 'AI分析',
  Settings = '設定',
}
