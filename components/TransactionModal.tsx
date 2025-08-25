
import React, { useState, useEffect } from 'react';
import { Transaction, Category } from '../types';
import { useDb } from '../hooks/useDb';
import { parseTransactionText } from '../services/geminiService';

interface TransactionModalProps {
  onClose: () => void;
  transaction?: Transaction;
  categories: Category[];
}

const TransactionModal: React.FC<TransactionModalProps> = ({ onClose, transaction, categories }) => {
  const db = useDb();
  const [type, setType] = useState<'expense' | 'income'>(transaction?.type || 'expense');
  const [amount, setAmount] = useState<string>(transaction?.amount.toString() || '');
  const [categoryId, setCategoryId] = useState<string>(transaction?.categoryId.toString() || '');
  const [description, setDescription] = useState(transaction?.description || '');
  const [date, setDate] = useState(transaction?.date ? transaction.date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');

  const [aiInput, setAiInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [aiError, setAiError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !categoryId || !date) {
      setError('請填寫所有必填欄位。');
      return;
    }
    
    const newTransaction: Omit<Transaction, 'id'> = {
      amount: parseFloat(amount),
      type,
      categoryId: parseInt(categoryId, 10),
      description,
      date: new Date(date),
    };

    try {
      if (transaction?.id) {
        await db.transactions.update(transaction.id, newTransaction);
      } else {
        await db.transactions.add(newTransaction as Transaction);
      }
      onClose();
    } catch (err) {
      console.error('Failed to save transaction:', err);
      setError('儲存失敗，請稍後再試。');
    }
  };
  
  const handleAiParse = async () => {
      if (!aiInput.trim()) return;
      setIsParsing(true);
      setAiError('');
      setError('');
      try {
        const result = await parseTransactionText(aiInput, categories);
        if (result) {
            setAmount(result.amount.toString());
            setDescription(result.description);
            setType(result.type);
            const foundCategory = categories.find(c => c.name === result.categoryName);
            if (foundCategory && foundCategory.id) {
                setCategoryId(foundCategory.id.toString());
            }
            setAiInput(''); // Clear input on success
        } else {
            setAiError("AI 無法解析您的輸入。");
        }
      } catch (err: any) {
        setAiError(err.message || "AI 解析失敗。");
      } finally {
        setIsParsing(false);
      }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">{transaction ? '編輯交易' : '新增交易'}</h2>
        
        {/* AI Smart Input */}
        <div className="mb-4">
            <label htmlFor="ai-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300">智能記帳 (AI)</label>
            <div className="mt-1 flex rounded-md shadow-sm">
                <input
                    type="text"
                    id="ai-input"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAiParse()}
                    placeholder="例如：午餐麥當勞 150 元"
                    className="flex-1 block w-full rounded-none rounded-l-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    disabled={isParsing}
                />
                <button
                    type="button"
                    onClick={handleAiParse}
                    disabled={isParsing}
                    className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-600 text-gray-500 dark:text-gray-300 text-sm hover:bg-gray-100 dark:hover:bg-gray-500 disabled:bg-gray-200 dark:disabled:bg-gray-700"
                >
                    {isParsing ? '解析中...' : '解析'}
                </button>
            </div>
            {aiError && <p className="mt-2 text-sm text-red-500">{aiError}</p>}
        </div>

        <div className="h-px bg-gray-200 dark:bg-gray-700 my-4"></div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex rounded-md shadow-sm">
              <button type="button" onClick={() => setType('expense')} className={`flex-1 py-2 px-4 rounded-l-md text-sm font-medium ${type === 'expense' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>支出</button>
              <button type="button" onClick={() => setType('income')} className={`flex-1 py-2 px-4 rounded-r-md text-sm font-medium ${type === 'income' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>收入</button>
            </div>
          </div>
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">金額</label>
            <input type="number" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">類別</label>
            <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" required>
              <option value="" disabled>選擇一個類別</option>
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">描述</label>
            <input type="text" id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">日期</label>
            <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm py-2 px-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end space-x-3 pt-2">
            <button type="button" onClick={onClose} className="bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500">取消</button>
            <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">儲存</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
