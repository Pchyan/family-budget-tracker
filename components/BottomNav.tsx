
import React from 'react';
import { Page } from '../types';
import { HomeIcon, ListIcon, PieChartIcon, SparklesIcon, SettingsIcon } from './Icons';

interface BottomNavProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const NavItem: React.FC<{
  page: Page;
  icon: React.ReactNode;
  activePage: Page;
  setActivePage: (page: Page) => void;
}> = ({ page, icon, activePage, setActivePage }) => (
  <button
    onClick={() => setActivePage(page)}
    className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
      activePage === page
        ? 'text-blue-500 dark:text-blue-400'
        : 'text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400'
    }`}
    aria-label={page}
  >
    {icon}
    <span className="text-xs mt-1">{page}</span>
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activePage, setActivePage }) => {
  return (
    <footer className="fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg">
      <div className="flex justify-around h-full">
        <NavItem page={Page.Dashboard} icon={<HomeIcon />} activePage={activePage} setActivePage={setActivePage} />
        <NavItem page={Page.Transactions} icon={<ListIcon />} activePage={activePage} setActivePage={setActivePage} />
        <NavItem page={Page.Budgets} icon={<PieChartIcon />} activePage={activePage} setActivePage={setActivePage} />
        <NavItem page={Page.Analysis} icon={<SparklesIcon />} activePage={activePage} setActivePage={setActivePage} />
        <NavItem page={Page.Settings} icon={<SettingsIcon />} activePage={activePage} setActivePage={setActivePage} />
      </div>
    </footer>
  );
};

export default BottomNav;
