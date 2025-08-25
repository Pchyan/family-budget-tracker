
import React from 'react';
import { Transaction, Category } from '../types';
import { GetCategoryIcon } from './Icons';

interface TransactionListItemProps {
  transaction: Transaction;
  category?: Category;
  onEdit: () => void;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({ transaction, category, onEdit }) => {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', minimumFractionDigits: 0 }).format(amount);
    };

    return (
        <li onClick={onEdit} className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-4">
                {category ? GetCategoryIcon(category.icon, "w-6 h-6 text-gray-600 dark:text-gray-300") : null}
            </div>
            <div className="flex-1">
                <p className="font-semibold text-gray-800 dark:text-gray-100">{transaction.description || category?.name || '交易'}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{category?.name || '未分類'}</p>
            </div>
            <div className="text-right">
                <p className={`font-semibold ${transaction.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                    {transaction.type === 'income' ? '+' : '-'} {formatCurrency(transaction.amount)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    {transaction.date.toLocaleDateString('zh-TW', { month: '2-digit', day: '2-digit' })}
                </p>
            </div>
        </li>
    );
};

export default TransactionListItem;
