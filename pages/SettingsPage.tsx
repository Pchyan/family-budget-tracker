
import React, { useState, useEffect, useRef } from 'react';
import { saveApiKey, getApiKey } from '../services/apiKeyService';
import { useDb } from '../hooks/useDb';
import { EyeIcon, EyeOffIcon, DatabaseIcon, DownloadIcon, UploadIcon, TrashIcon } from '../components/Icons';
import { ExportData } from '../services/database';

const SettingsPage: React.FC = () => {
  const db = useDb();
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [dataMessage, setDataMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const storedKey = getApiKey();
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);
  
  const showDataMessage = (type: 'success' | 'error', text: string) => {
    setDataMessage({ type, text });
    setTimeout(() => setDataMessage(null), 3000);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      saveApiKey(apiKey);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      setSaveStatus('error');
      console.error("Failed to save API key", error);
    }
  };

  const handleExport = async () => {
    try {
        const data = await db.exportData();
        const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
        const link = document.createElement("a");
        link.href = jsonString;
        const timestamp = new Date().toISOString().slice(0, 19).replace('T', '_').replace(/:/g, '-');
        link.download = `budget-app-backup-${timestamp}.json`;
        link.click();
        showDataMessage('success', '資料已成功匯出！');
    } catch (err) {
        console.error("Failed to export data:", err);
        showDataMessage('error', '資料匯出失敗。');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.confirm("匯入資料將會覆蓋所有現有資料，您確定要繼續嗎？")) {
        if(fileInputRef.current) fileInputRef.current.value = "";
        return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const content = event.target?.result as string;
            const data = JSON.parse(content) as ExportData;
            await db.importData(data);
            showDataMessage('success', '資料已成功匯入！頁面即將刷新...');
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            console.error("Failed to import data:", err);
            showDataMessage('error', '匯入失敗，檔案格式錯誤。');
        } finally {
            if(fileInputRef.current) fileInputRef.current.value = "";
        }
    };
    reader.onerror = () => {
        showDataMessage('error', '讀取檔案失敗。');
        if(fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file);
  };
  
  const handleClearData = async () => {
    if (window.confirm("您確定要清除所有資料嗎？此操作無法復原！")) {
        try {
            await db.clearAllData();
            showDataMessage('success', '所有資料已清除。頁面即將刷新...');
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            console.error("Failed to clear data:", err);
            showDataMessage('error', '清除資料時發生錯誤。');
        }
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">API 金鑰設定</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          為了使用「智能記帳」與「AI 分析」功能，您需要提供自己的 Google Gemini API 金鑰。您的金鑰只會儲存在此裝置上，我們絕不會將其傳送到任何伺服器。
        </p>
        <form onSubmit={handleSaveApiKey} className="space-y-4">
          <div>
            <label htmlFor="api-key" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Gemini API 金鑰
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <input
                id="api-key"
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="block w-full pr-10 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500 rounded-md py-2 px-3"
                placeholder="在此貼上您的 API 金鑰"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                  aria-label={showApiKey ? '隱藏金鑰' : '顯示金鑰'}
                >
                  {showApiKey ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end space-x-4">
            {saveStatus === 'success' && (
              <p className="text-sm text-green-500">儲存成功！</p>
            )}
            {saveStatus === 'error' && (
              <p className="text-sm text-red-500">儲存失敗。</p>
            )}
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              儲存金鑰
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg">
        <div className="flex items-center mb-4">
            <DatabaseIcon className="w-6 h-6 text-gray-600 dark:text-gray-300 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">資料管理</h2>
        </div>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          您可以將您的所有交易和預算資料匯出為一個 JSON 檔案作為備份，或從備份檔案中匯入資料。
        </p>

        <div className="space-y-3">
            <button onClick={handleExport} className="w-full flex items-center justify-center p-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors font-medium">
                <DownloadIcon className="mr-3"/> 匯出資料
            </button>
            <button onClick={handleImportClick} className="w-full flex items-center justify-center p-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors font-medium">
                 <UploadIcon className="mr-3"/> 匯入資料
            </button>
            <input type="file" accept=".json" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        </div>
        
        {dataMessage && (
            <div className={`mt-4 text-sm text-center font-medium ${dataMessage.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                {dataMessage.text}
            </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-red-500">危險區域</h3>
            <p className="text-gray-600 dark:text-gray-400 mt-2 mb-4 text-sm">
              此操作將會永久刪除您的所有資料，且無法復原。
            </p>
            <button onClick={handleClearData} className="w-full flex items-center justify-center p-3 bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors font-medium">
                 <TrashIcon className="mr-3"/> 清除所有資料
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
