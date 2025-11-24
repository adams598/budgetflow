import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute } from '../types';
import { getFinancialAdvice } from '../services/geminiService';
import { Button } from '../components/ui/Button';

export const Dashboard = () => {
  const { user, envelopes, transactions, navigate, addTransaction } = useBudget();
  const [showAdvisor, setShowAdvisor] = useState(false);
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advice, setAdvice] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Transaction Modal State
  const [txAmount, setTxAmount] = useState('');
  const [txDesc, setTxDesc] = useState('');
  const [txEnvId, setTxEnvId] = useState('');

  // 1. Calculate Balances (US-007)
  const totalBudget = envelopes.reduce((sum, e) => sum + e.budget, 0);
  const totalSpent = envelopes.reduce((sum, e) => sum + e.spent, 0);
  const available = totalBudget - totalSpent;
  const percentSpent = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

  // 2. Calculate "Reste à vivre" (US-008)
  // Assuming 'income' would be a user setting, but for now we'll approximate:
  // Reste à vivre = Total Available - (Fixed Expenses not yet paid)
  // For this demo, let's treat "Permanent" envelopes as fixed costs.
  const fixedExpensesBudget = envelopes.filter(e => e.type === 'permanent').reduce((acc, val) => acc + val.budget, 0);
  const fixedExpensesSpent = envelopes.filter(e => e.type === 'permanent').reduce((acc, val) => acc + val.spent, 0);
  const remainingFixed = Math.max(0, fixedExpensesBudget - fixedExpensesSpent);
  
  // Purely discretionary money left
  const leftToLive = available - remainingFixed; 
  const leftToLiveColor = leftToLive < 100 ? 'text-red-500' : leftToLive < 300 ? 'text-orange-500' : 'text-emerald-500';

  // 3. Alerts logic (US-018)
  const alerts = envelopes.filter(e => {
    const p = (e.spent / e.budget) * 100;
    return p >= e.alertThreshold;
  });

  const handleSmartAdvice = async () => {
    setAdvisorLoading(true);
    setShowAdvisor(true);
    const context = JSON.stringify({ envelopes, transactions: transactions.slice(0, 5) });
    const result = await getFinancialAdvice(context, "Give me a quick status update and one tip for my remaining budget.");
    setAdvice(result);
    setAdvisorLoading(false);
  };

  const handleSubmitTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || !txDesc) return;
    
    // Find merchant from description or generic
    const env = envelopes.find(e => e.id === txEnvId);
    
    await addTransaction({
        amount: parseFloat(txAmount),
        date: new Date().toISOString().split('T')[0],
        description: txDesc,
        merchant: txDesc,
        envelopeId: txEnvId,
        status: 'completed',
        type: 'expense',
        categoryId: env?.categoryId
    });
    setShowAddModal(false);
    setTxAmount('');
    setTxDesc('');
    setTxEnvId('');
  };

  return (
    <Layout>
      <div className="p-4 space-y-6">
        {/* Header */}
        <header className="flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold">Hi, {user?.name}</h1>
                <p className="text-slate-500 dark:text-slate-400">Here is your financial overview.</p>
            </div>
            <button className="bg-white dark:bg-slate-800 p-2 rounded-full shadow-sm" onClick={() => navigate(AppRoute.SETTINGS)}>
                <img src={user?.avatar || "https://i.pravatar.cc/150"} alt="Profile" className="w-10 h-10 rounded-full" />
            </button>
        </header>

        {/* Main Balance Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium uppercase tracking-wide">Available to Spend</p>
            <h2 className="text-4xl font-bold text-emerald-500 mt-2 mb-4">€{available.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
            
            <div className="w-full bg-slate-100 dark:bg-slate-700 h-3 rounded-full overflow-hidden">
                <div 
                    className={`h-full rounded-full transition-all duration-500 ${percentSpent > 90 ? 'bg-danger' : percentSpent > 70 ? 'bg-warning' : 'bg-primary'}`} 
                    style={{ width: `${percentSpent}%` }}
                ></div>
            </div>
            <div className="flex justify-between mt-2 text-sm text-slate-500">
                <span>€{totalSpent.toFixed(0)} spent</span>
                <span>€{totalBudget.toFixed(0)} limit</span>
            </div>
        </div>

        {/* "Reste à vivre" Widget (US-008) */}
        <div className="grid grid-cols-2 gap-4">
             <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-800/50">
                <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-blue-600">account_balance_wallet</span>
                    <span className="font-bold text-sm text-blue-900 dark:text-blue-100">Discretionary</span>
                </div>
                <p className={`text-2xl font-bold ${leftToLiveColor}`}>€{leftToLive.toFixed(0)}</p>
                <p className="text-xs text-blue-600 dark:text-blue-300">After fixed costs</p>
             </div>
             
             <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-2xl border border-purple-100 dark:border-purple-800/50">
                <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-purple-600">calendar_month</span>
                    <span className="font-bold text-sm text-purple-900 dark:text-purple-100">Days Left</span>
                </div>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">12</p>
                <p className="text-xs text-purple-600 dark:text-purple-300">Until reset</p>
             </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
            <Button onClick={() => setShowAddModal(true)} icon="add">Transaction</Button>
            <Button variant="secondary" onClick={handleSmartAdvice} icon="psychology">Advisor</Button>
        </div>

        {/* Smart Advisor Result */}
        {showAdvisor && (
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined">auto_awesome</span>
                    <h3 className="font-bold">Gemini Insights</h3>
                </div>
                {advisorLoading ? (
                    <p className="animate-pulse">Analyzing your finances...</p>
                ) : (
                    <div className="prose prose-invert text-sm max-w-none">
                        {advice}
                    </div>
                )}
            </div>
        )}

        {/* Alerts (US-018) */}
        {alerts.length > 0 && (
            <div className="space-y-3">
                <h3 className="font-bold text-lg">Alerts</h3>
                {alerts.map(e => (
                    <div key={e.id} className="flex items-center gap-4 bg-red-50 dark:bg-red-900/20 p-4 rounded-xl border border-red-100 dark:border-red-900/50">
                        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-800 flex items-center justify-center text-red-600 dark:text-red-200 shrink-0">
                            <span className="material-symbols-outlined">warning</span>
                        </div>
                        <div>
                            <p className="font-bold text-red-800 dark:text-red-200">{e.name} Alert</p>
                            <p className="text-sm text-red-600 dark:text-red-300">You've used {((e.spent/e.budget)*100).toFixed(0)}% of your budget.</p>
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* Recent Transactions */}
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Recent Transactions</h3>
                <button className="text-primary text-sm font-medium">View All</button>
            </div>
            <div className="space-y-3">
                {transactions.slice(0, 5).map(t => (
                    <div key={t.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500">
                                <span className="material-symbols-outlined">receipt</span>
                            </div>
                            <div>
                                <p className="font-bold">{t.merchant}</p>
                                <p className="text-xs text-slate-500">{t.date}</p>
                            </div>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white">-€{t.amount.toFixed(2)}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Simple Add Transaction Modal */}
        {showAddModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom">
                    <h2 className="text-xl font-bold mb-4">Add Transaction</h2>
                    <form onSubmit={handleSubmitTransaction} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Amount</label>
                            <input 
                                type="number" 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                                placeholder="0.00"
                                value={txAmount}
                                onChange={e => setTxAmount(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Description</label>
                            <input 
                                type="text" 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                                placeholder="e.g. Groceries"
                                value={txDesc}
                                onChange={e => setTxDesc(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Envelope (Optional)</label>
                            <select 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                value={txEnvId}
                                onChange={e => setTxEnvId(e.target.value)}
                            >
                                <option value="">No Envelope</option>
                                {envelopes.map(e => (
                                    <option key={e.id} value={e.id}>{e.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <Button type="button" variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>Cancel</Button>
                            <Button type="submit" fullWidth>Add</Button>
                        </div>
                    </form>
                </div>
            </div>
        )}
      </div>
    </Layout>
  );
};