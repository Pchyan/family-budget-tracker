import React, { useState, useMemo } from 'react';
import { useLiveDbContext, useDb } from '../hooks/useDb';
import { Budget, Category, Transaction } from '../types';
import BudgetCard from '../components/BudgetCard';

interface BudgetsData {
  categories: Category[];
  budgets: Budget[];
  transactions: Transaction[];
}

const BudgetsPage: React.FC = () => {
  const db = useDb();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  
  const data = useLiveDbContext<BudgetsData>(async (db) => {
    const categories = await db.categories.toArray();
    const budgets = await db.budgets.where('month').equals(selectedMonth).toArray();
    
    const startOfMonth = new Date(selectedMonth + '-01');
    const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0, 23, 59, 59);

    const transactions = await db.transactions
      .where('date')
      .between(startOfMonth, endOfMonth)
      .and(t => t.type === 'expense')
      .toArray();

    return { categories, budgets, transactions };
  }, [selectedMonth]);
  
  const budgetsMap = useMemo(() => {
    if (!data?.budgets) return new Map<number, Budget>();
    return new Map(data.budgets.map(b => [b.categoryId, b]));
  }, [data?.budgets]);

  const expensesMap = useMemo(() => {
    const map = new Map<number, number>();
    if (!data?.transactions) return map;
    data.transactions.forEach(t => {
      map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount);
    });
    return map;
  }, [data?.transactions]);
  
  const handleBudgetChange = async (categoryId: number, amount: number) => {
    const existingBudget = budgetsMap.get(categoryId);
    if (existingBudget) {
      if (amount > 0) {
        await db.budgets.update(existingBudget.id!, { amount });
      } else {
        await db.budgets.delete(existingBudget.id!);
      }
    } else if (amount > 0) {
      await db.budgets.add({ categoryId, amount, month: selectedMonth });
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
        <label htmlFor="month-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">選擇月份</label>
        <input
          type="month"
          id="month-select"
          value={selectedMonth}
          onChange={e => setSelectedMonth(e.target.value)}
          className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {data?.categories ? (
        data.categories.map(category => (
          <BudgetCard
            key={category.id!}
            category={category}
            budgetAmount={budgetsMap.get(category.id!)?.amount || 0}
            spentAmount={expensesMap.get(category.id!) || 0}
            onBudgetChange={(amount) => handleBudgetChange(category.id!, amount)}
          />
        ))
      ) : (
        <p>讀取類別中...</p>
      )}
    </div>
  );
};

export default BudgetsPage;