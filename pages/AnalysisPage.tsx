
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useDb } from '../hooks/useDb';
import { Transaction, Category } from '../types';
import { getApiKey } from '../services/apiKeyService';

const AnalysisPage: React.FC = () => {
    const db = useDb();
    const [isLoading, setIsLoading] = useState(false);
    const [analysisResult, setAnalysisResult] = useState('');
    const [error, setError] = useState('');

    const handleAnalysis = async () => {
        const apiKey = getApiKey();
        if (!apiKey) {
            setError("請至「設定」頁面輸入您的 Gemini API 金鑰。");
            return;
        }

        setIsLoading(true);
        setError('');
        setAnalysisResult('');

        try {
            const ai = new GoogleGenAI({ apiKey });
            const model = 'gemini-2.5-flash';

            const today = new Date();
            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            
            const transactions: Transaction[] = await db.transactions
                .where('date')
                .aboveOrEqual(startOfMonth)
                .and(t => t.type === 'expense')
                .toArray();

            if (transactions.length === 0) {
                setAnalysisResult("本月尚無支出紀錄可供分析。");
                setIsLoading(false);
                return;
            }

            const categories: Category[] = await db.categories.toArray();
            const categoriesMap = new Map(categories.map(c => [c.id!, c.name]));

            const transactionsData = transactions.map(t => ({
                amount: t.amount,
                category: categoriesMap.get(t.categoryId) || '未知',
                description: t.description,
                date: t.date.toISOString().split('T')[0]
            }));

            const prompt = `
                Analyze the following JSON data of my spending this month. I am from Taiwan (use TWD/NTD as currency).
                Provide a friendly, encouraging, and insightful summary of my spending habits in Traditional Chinese.
                
                - What are my top 3 spending categories?
                - Offer one or two practical suggestions for how I might be able to save some money.
                - Keep the tone positive and helpful. Start with a friendly greeting.
                - Format the response as simple text, using newlines for paragraphs. Do not use markdown.

                My spending data:
                ${JSON.stringify(transactionsData)}
            `;

            const response = await ai.models.generateContent({
                model,
                contents: prompt,
            });
            
            setAnalysisResult(response.text);

        } catch (err) {
            console.error("Error fetching analysis:", err);
            setError("無法取得 AI 分析結果，請確認您的 API 金鑰是否正確。");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="p-4 text-center">
            <h2 className="text-2xl font-bold mb-2 text-gray-800 dark:text-white">AI 智能分析</h2>
            <p className="mb-6 text-gray-600 dark:text-gray-400">讓 AI 幫您分析本月的消費習慣並提供建議。</p>
            
            <button
                onClick={handleAnalysis}
                disabled={isLoading}
                className="bg-blue-500 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-blue-600 disabled:bg-blue-300 dark:disabled:bg-blue-800 transition-colors"
            >
                {isLoading ? '分析中...' : '開始分析'}
            </button>

            {error && <p className="mt-4 text-red-500">{error}</p>}
            
            {analysisResult && (
                <div className="mt-6 text-left bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                   <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{analysisResult}</p>
                </div>
            )}
        </div>
    );
};

export default AnalysisPage;
