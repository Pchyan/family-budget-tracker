
import React, { useState, useMemo } from 'react';
import BottomNav from './components/BottomNav';
import Header from './components/Header';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import BudgetsPage from './pages/BudgetsPage';
import AnalysisPage from './pages/AnalysisPage';
import SettingsPage from './pages/SettingsPage'; // Import SettingsPage
import { Page } from './types';
import { db } from './services/database';
import { DbContext } from './hooks/useDb';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>(Page.Dashboard);

  const renderPage = () => {
    switch (activePage) {
      case Page.Dashboard:
        return <DashboardPage />;
      case Page.Transactions:
        return <TransactionsPage />;
      case Page.Budgets:
        return <BudgetsPage />;
      case Page.Analysis:
        return <AnalysisPage />;
      case Page.Settings: // Add case for Settings
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  const dbInstance = useMemo(() => db, []);

  return (
    <DbContext.Provider value={dbInstance}>
      <div className="min-h-screen font-sans antialiased text-gray-800 bg-gray-50 dark:bg-gray-900 dark:text-gray-200">
        <div className="relative flex flex-col h-screen">
          <Header activePage={activePage} />
          <main className="flex-1 overflow-y-auto pb-20 px-4 pt-4">
            {renderPage()}
          </main>
          <BottomNav activePage={activePage} setActivePage={setActivePage} />
        </div>
      </div>
    </DbContext.Provider>
  );
};

export default App;
