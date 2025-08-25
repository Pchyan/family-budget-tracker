
import React, { useState, useEffect } from 'react';
import { Category } from '../types';
import { GetCategoryIcon } from './Icons';

interface BudgetCardProps {
  category: Category;
  budgetAmount: number;
  spentAmount: number;
  onBudgetChange: (amount: number) => void;
}

const BudgetCard: React.FC<BudgetCardProps> = ({ category, budgetAmount, spentAmount, onBudgetChange }) => {
  const [inputValue, setInputValue] = useState(budgetAmount.toString());
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setInputValue(budgetAmount.toString());
  }, [budgetAmount]);

  const progress = budgetAmount > 0 ? (spentAmount / budgetAmount) * 100 : 0;
  
  let progressBarColor = 'bg-green-500';
  if (progress > 75) progressBarColor = 'bg-yellow-500';
  if (progress > 100) progressBarColor = 'bg-red-500';

  const remaining = budgetAmount - spentAmount;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', minimumFractionDigits: 0 }).format(amount);
  };

  const handleSave = () => {
    const newAmount = parseFloat(inputValue) || 0;
    onBudgetChange(newAmount);
    setIsEditing(false);
  };
  
  const handleCancel = () => {
    setInputValue(budgetAmount.toString());
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
            {GetCategoryIcon(category.icon, "w-6 h-6 text-gray-600 dark:text-gray-300 mr-3")}
            <span className="font-semibold text-lg text-gray-800 dark:text-white">{category.name}</span>
        </div>
        {!isEditing ? (
             <button onClick={() => setIsEditing(true)} className="text-sm text-blue-500 hover:underline">
               {budgetAmount > 0 ? formatCurrency(budgetAmount) : '設定預算'}
            </button>
        ) : (
            <div className="flex items-center space-x-2">
                 <input
                    type="number"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="w-24 text-right border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md shadow-sm py-1 px-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    autoFocus
                />
                 <button onClick={handleSave} className="text-sm text-green-500">儲存</button>
                 <button onClick={handleCancel} className="text-sm text-red-500">取消</button>
            </div>
        )}
      </div>

      {budgetAmount > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
            <span>已花費 {formatCurrency(spentAmount)}</span>
            <span className={remaining >= 0 ? '' : 'text-red-500'}>
                剩下 {formatCurrency(remaining)}
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className={`h-2.5 rounded-full ${progressBarColor}`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetCard;
