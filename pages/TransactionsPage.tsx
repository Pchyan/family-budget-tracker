import React, { useState, useMemo } from 'react';
import { useLiveDbContext } from '../hooks/useDb';
import { PlusIcon } from '../components/Icons';
import TransactionModal from '../components/TransactionModal';
import TransactionListItem from '../components/TransactionListItem';
import { Transaction, Category } from '../types';

interface TransactionsData {
  transactions: Transaction[];
  categories: Category[];
}

const TransactionsPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);

  const data = useLiveDbContext<TransactionsData>(async (db) => {
    const transactions = await db.transactions.orderBy('date').reverse().toArray();
    const categories = await db.categories.toArray();
    return { transactions, categories };
  }, []);

  const categoriesMap = useMemo(() => {
    if (!data?.categories) return new Map<number, Category>();
    return new Map(data.categories.map(cat => [cat.id!, cat]));
  }, [data?.categories]);

  const handleAddClick = () => {
    setEditingTransaction(undefined);
    setIsModalOpen(true);
  };

  const handleEditClick = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(undefined);
  };

  return (
    <div className="relative">
      {data?.transactions && data.transactions.length > 0 ? (
        <ul className="space-y-3">
          {data.transactions.map(tx => (
            <TransactionListItem
              key={tx.id}
              transaction={tx}
              category={categoriesMap.get(tx.categoryId)}
              onEdit={() => handleEditClick(tx)}
            />
          ))}
        </ul>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-500 dark:text-gray-400">還沒有任何交易紀錄。</p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">點擊右下角的 '+' 新增一筆！</p>
        </div>
      )}

      <button
        onClick={handleAddClick}
        className="fixed bottom-20 right-5 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        aria-label="新增交易"
      >
        <PlusIcon className="w-8 h-8" />
      </button>

      {isModalOpen && (
        <TransactionModal
          onClose={handleCloseModal}
          transaction={editingTransaction}
          categories={data?.categories || []}
        />
      )}
    </div>
  );
};

export default TransactionsPage;