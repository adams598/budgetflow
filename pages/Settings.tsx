import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute } from '../types';

export const Settings = () => {
  const { user, theme, toggleTheme, navigate, logout, resetData } = useBudget();

  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
        <h3 className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h3>
        <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700">
            {children}
        </div>
    </div>
  );

  const Item = ({ icon, label, value, onClick, toggle, color = "text-slate-900 dark:text-white" }: any) => (
    <div 
        onClick={onClick}
        className={`flex items-center gap-4 p-4 border-b border-slate-100 dark:border-slate-700 last:border-0 ${onClick ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700' : ''}`}
    >
        <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">{icon}</span>
        </div>
        <span className={`flex-1 font-medium ${color}`}>{label}</span>
        {toggle !== undefined ? (
            <div 
                className={`w-12 h-7 rounded-full p-1 transition-colors ${toggle ? 'bg-primary' : 'bg-slate-300'}`}
                onClick={(e) => { e.stopPropagation(); onClick(); }}
            >
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${toggle ? 'translate-x-5' : ''}`}></div>
            </div>
        ) : (
            <div className="flex items-center gap-2 text-slate-500">
                {value && <span className="text-sm">{value}</span>}
                <span className="material-symbols-outlined text-lg">chevron_right</span>
            </div>
        )}
    </div>
  );

  const handleReset = () => {
      if(window.confirm("WARNING: This will delete all your local data (users, envelopes, cards). This cannot be undone.")) {
          resetData();
      }
  }

  return (
    <Layout>
      <div className="p-4 pb-24">
         <header className="flex items-center gap-4 mb-6 sticky top-0 bg-background-light dark:bg-background-dark py-2 z-10">
            <button onClick={() => navigate(AppRoute.DASHBOARD)} className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-xl font-bold flex-1 text-center">Settings</h1>
            <div className="w-10"></div>
        </header>

        {/* Profile Header */}
        <div className="flex flex-col items-center mb-8">
            <div className="relative mb-3">
                <img src={user?.avatar || "https://i.pravatar.cc/150"} alt="Profile" className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-slate-800 shadow-md" />
                <button className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full border-2 border-white dark:border-slate-800">
                    <span className="material-symbols-outlined text-sm">edit</span>
                </button>
            </div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <p className="text-slate-500">{user?.email}</p>
        </div>

        <Section title="Account">
            <Item icon="person" label="Edit Profile" onClick={() => {}} />
            <Item icon="workspace_premium" label="Manage Subscription" onClick={() => {}} />
            <Item icon="account_balance" label="Connected Banks" onClick={() => {}} />
        </Section>

        <Section title="Preferences">
            <Item icon="notifications" label="Notifications" onClick={() => {}} />
            <Item 
                icon="dark_mode" 
                label="Dark Mode" 
                toggle={theme === 'dark'} 
                onClick={toggleTheme} 
            />
            <Item icon="payments" label="Currency" value={user?.currency} onClick={() => {}} />
            <Item icon="language" label="Language" value="English" onClick={() => {}} />
        </Section>

        <Section title="Security">
            <Item icon="lock" label="Change Password" onClick={() => {}} />
            <Item icon="fingerprint" label="Biometrics" toggle={user?.biometricsEnabled} onClick={() => {}} />
            <Item icon="shield" label="Two-Factor Auth" onClick={() => {}} />
        </Section>
        
        <Section title="Data Management">
            <Item icon="database" label="Reset App Data" onClick={handleReset} color="text-red-500" />
        </Section>

        <button 
            onClick={logout}
            className="w-full p-4 rounded-xl bg-red-50 text-red-600 font-bold flex items-center justify-center gap-2 mb-8"
        >
            <span className="material-symbols-outlined">logout</span>
            Log Out
        </button>

        <p className="text-center text-xs text-slate-400">BudgetFlow v1.3.0</p>
      </div>
    </Layout>
  );
};