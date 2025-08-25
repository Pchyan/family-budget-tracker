
import React from 'react';
import { Page } from '../types';

interface HeaderProps {
    activePage: Page;
}

const Header: React.FC<HeaderProps> = ({ activePage }) => {
    return (
        <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-center h-16">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">{activePage}</h1>
                </div>
            </div>
        </header>
    );
};

export default Header;
