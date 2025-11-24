import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { AppRoute } from '../types';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentRoute, navigate } = useBudget();

  const navItems = [
    { route: AppRoute.DASHBOARD, icon: 'dashboard', label: 'Home' },
    { route: AppRoute.PROJECTS, icon: 'rocket_launch', label: 'Projects' },
    { route: AppRoute.ENVELOPES, icon: 'account_balance_wallet', label: 'Envelopes' },
    { route: AppRoute.CARDS, icon: 'credit_card', label: 'Cards' },
    { route: AppRoute.MONEY_POTS, icon: 'card_giftcard', label: 'Pots' },
    { route: AppRoute.SETTINGS, icon: 'settings', label: 'Settings' },
  ];

  return (
    <div className="flex h-screen w-full bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4">
        <div className="flex items-center gap-3 mb-8 px-2">
          <span className="material-symbols-outlined text-primary text-3xl">account_balance_wallet</span>
          <h1 className="text-xl font-bold">BudgetFlow</h1>
        </div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.route}
              onClick={() => navigate(item.route)}
              className={`flex items-center w-full p-3 rounded-lg gap-3 transition-colors ${
                currentRoute === item.route 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 md:pb-0 relative">
        <div className="mx-auto max-w-2xl md:max-w-4xl min-h-full">
          {children}
        </div>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 flex justify-around items-center h-20 px-2 z-50">
        {navItems.map((item) => (
          <button
            key={item.route}
            onClick={() => navigate(item.route)}
            className={`flex flex-col items-center justify-center w-full h-full gap-1 ${
              currentRoute === item.route ? 'text-primary' : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            <span className={`material-symbols-outlined ${currentRoute === item.route ? 'filled' : ''}`}>
              {item.icon}
            </span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};