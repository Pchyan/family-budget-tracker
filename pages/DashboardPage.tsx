
import React from 'react';
import { useLiveDbContext } from '../hooks/useDb';

const DashboardPage: React.FC = () => {
  const summary = useLiveDbContext(async (db) => {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const transactions = await db.transactions
      .where('date')
      .between(startOfMonth, endOfMonth)
      .toArray();

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const totalBalance = await db.transactions.toArray().then(allTransactions => {
        const income = allTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const expense = allTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        return income - expense;
    });

    return {
      totalIncome,
      totalExpense,
      monthlyBalance: totalIncome - totalExpense,
      totalBalance
    };
  }, []);

  if (!summary) {
    return <div className="text-center text-gray-500 dark:text-gray-400">讀取中...</div>;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', minimumFractionDigits: 0 }).format(amount);
  };
  
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
          <h2 className="text-lg font-medium text-gray-500 dark:text-gray-400">總資產</h2>
          <p className={`text-4xl font-bold mt-2 ${summary.totalBalance >= 0 ? 'text-gray-800 dark:text-white' : 'text-red-500'}`}>
            {formatCurrency(summary.totalBalance)}
          </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
            <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400">本月收入</h3>
            <p className="text-3xl font-semibold text-green-500 mt-2">{formatCurrency(summary.totalIncome)}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
            <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400">本月支出</h3>
            <p className="text-3xl font-semibold text-red-500 mt-2">{formatCurrency(summary.totalExpense)}</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
          <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400">本月結餘</h3>
          <p className={`text-3xl font-semibold mt-2 ${summary.monthlyBalance >= 0 ? 'text-gray-800 dark:text-white' : 'text-red-500'}`}>
            {formatCurrency(summary.monthlyBalance)}
          </p>
      </div>
    </div>
  );
};

export default DashboardPage;
