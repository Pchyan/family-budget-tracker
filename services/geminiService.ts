
import { GoogleGenAI, Type, GenerateContentResponse } from '@google/genai';
import { Category } from '../types';
import { getApiKey } from './apiKeyService';

interface ParsedTransaction {
    amount: number;
    description: string;
    categoryName: string;
    type: 'income' | 'expense';
}

export const parseTransactionText = async (text: string, categories: Category[]): Promise<ParsedTransaction | null> => {
    const apiKey = getApiKey();
    if (!apiKey) {
        throw new Error("請至「設定」頁面輸入您的 Gemini API 金鑰。");
    }
    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';
    
    const categoryNames = categories.map(c => c.name).join(', ');

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: `Parse the following transaction text: "${text}". Based on the description, determine if it is 'income' or 'expense'. Also, choose the most appropriate category from the following list: ${categoryNames}.`,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        amount: { type: Type.NUMBER, description: "The numeric amount of the transaction." },
                        description: { type: Type.STRING, description: "A clean description of the transaction." },
                        categoryName: { type: Type.STRING, description: `The best matching category from the provided list.` },
                        type: { type: Type.STRING, description: "The type of transaction, either 'income' or 'expense'." }
                    },
                    required: ["amount", "description", "categoryName", "type"]
                }
            }
        });

        const jsonString = response.text;
        const parsedResult = JSON.parse(jsonString);

        if (
            typeof parsedResult.amount === 'number' &&
            typeof parsedResult.description === 'string' &&
            typeof parsedResult.categoryName === 'string' &&
            (parsedResult.type === 'income' || parsedResult.type === 'expense')
        ) {
            return parsedResult as ParsedTransaction;
        }

        return null;
    } catch (error) {
        console.error("Error parsing transaction with Gemini:", error);
        throw new Error("AI 無法解析您的輸入，請確認您的 API 金鑰是否正確。");
    }
};
