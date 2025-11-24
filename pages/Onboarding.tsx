import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { AppRoute } from '../types';
import { Button } from '../components/ui/Button';

export const Onboarding = () => {
  const { navigate, user, updateUserProfile } = useBudget();
  const [name, setName] = useState('');
  
  const handleFinish = async () => {
    if (user) {
        await updateUserProfile({
            ...user,
            name: name || user.name || 'New User',
            // Ensure currency/theme defaults are set if missing, but respect existing
            currency: user.currency || 'EUR',
            theme: user.theme || 'light'
        });
        navigate(AppRoute.DASHBOARD);
    } else {
        // Fallback if somehow user is missing (should not happen in this flow)
        navigate(AppRoute.WELCOME);
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-6 items-center justify-center max-w-md mx-auto">
        <div className="w-full flex gap-2 mb-8">
            <div className="h-2 flex-1 bg-primary rounded-full"></div>
            <div className="h-2 flex-1 bg-primary rounded-full"></div>
            <div className="h-2 flex-1 bg-primary/30 rounded-full"></div>
        </div>

        <h1 className="text-3xl font-bold text-center mb-2">Welcome!</h1>
        <p className="text-slate-500 text-center mb-8">Let's set up your profile.</p>

        <div className="relative mb-6">
            <div className="w-32 h-32 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-4xl font-bold text-slate-400">
                {name ? name[0].toUpperCase() : (user?.name?.[0]?.toUpperCase() || 'A')}
            </div>
            <button className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-lg">
                <span className="material-symbols-outlined text-lg">edit</span>
            </button>
        </div>

        <div className="w-full mb-6">
            <label className="block font-medium mb-2">What should we call you?</label>
            <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                placeholder={user?.email || "e.g. Alex"}
            />
        </div>

        <div className="w-full space-y-3 mb-8">
            <p className="font-medium">Main Goal?</p>
            <button className="w-full p-4 rounded-xl border-2 border-primary bg-primary/5 flex items-center gap-4 text-left">
                <span className="material-symbols-outlined text-primary text-3xl">analytics</span>
                <span className="font-bold flex-1">Track Spending</span>
                <span className="material-symbols-outlined text-primary">check_circle</span>
            </button>
            <button className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4 text-left">
                <span className="material-symbols-outlined text-slate-400 text-3xl">savings</span>
                <span className="font-bold text-slate-600 dark:text-slate-400">Save Money</span>
            </button>
        </div>

        <Button fullWidth onClick={handleFinish}>Continue</Button>
    </div>
  );
};