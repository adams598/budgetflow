import React from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute } from '../types';
import { Button } from '../components/ui/Button';

export const EnvelopeDetail = () => {
  const { envelopes, transactions, routeParams, navigate, deleteEnvelope } = useBudget();
  const envelope = envelopes.find(e => e.id === routeParams.id);
  
  if (!envelope) return <Layout><div className="p-6">Envelope not found</div></Layout>;

  const envTransactions = transactions.filter(t => t.envelopeId === envelope.id);
  const remaining = envelope.budget - envelope.spent;
  const percent = (envelope.spent / envelope.budget) * 100;

  // New logic for US-020
  const getDaysRemaining = () => {
      if (!envelope?.dueDate) return null;
      const today = new Date();
      today.setHours(0,0,0,0);
      const due = new Date(envelope.dueDate);
      due.setHours(0,0,0,0);
      const diffTime = due.getTime() - today.getTime();
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysRemaining = getDaysRemaining();
  const isExpired = daysRemaining !== null && daysRemaining < 0;

  // Handlers
  const handleArchive = async () => {
      if(window.confirm("Archive/Delete this envelope?")) {
          await deleteEnvelope(envelope.id);
          navigate(AppRoute.ENVELOPES);
      }
  }

  return (
    <Layout>
        <div className="p-4 pb-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-background-light dark:bg-background-dark py-2 z-10">
                <button onClick={() => navigate(AppRoute.ENVELOPES)} className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <div className="flex flex-col items-center flex-1">
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        {envelope.name}
                    </h1>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${envelope.type === 'permanent' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' : 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'}`}>
                        {envelope.type === 'permanent' ? 'Monthly' : 'One-off Project'}
                    </span>
                </div>
                <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                    <span className="material-symbols-outlined">more_vert</span>
                </button>
            </div>

            {/* Permanent Cycle Info */}
            {envelope.type === 'permanent' && (
                 <div className="mb-6 p-4 rounded-xl border bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800 text-blue-800 dark:text-blue-200 flex items-center gap-3">
                    <span className="material-symbols-outlined">autorenew</span>
                    <div>
                        <p className="font-bold text-sm">Monthly Budget</p>
                        <p className="text-xs opacity-80">Resets automatically on the 1st.</p>
                    </div>
                 </div>
            )}

            {/* Due Date Alerts (US-020) */}
            {envelope.type === 'one-off' && daysRemaining !== null && (
                <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 ${
                    isExpired 
                        ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800 text-purple-800 dark:text-purple-200' 
                        : daysRemaining <= 1
                            ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800 text-red-800 dark:text-red-200'
                            : daysRemaining <= 7
                                ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800 text-orange-800 dark:text-orange-200'
                                : 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800 text-blue-800 dark:text-blue-200'
                }`}>
                    <span className="material-symbols-outlined text-2xl">
                        {isExpired ? 'alarm_off' : daysRemaining <= 1 ? 'hourglass_bottom' : 'calendar_clock'}
                    </span>
                    <div className="flex-1">
                        <p className="font-bold">
                            {isExpired 
                                ? 'Budget Expired' 
                                : daysRemaining === 0 
                                    ? `Last day for ${envelope.name}` 
                                    : daysRemaining === 1 
                                        ? `Only 1 day left!` 
                                        : daysRemaining <= 7 
                                            ? `Less than a week left`
                                            : `${daysRemaining} days remaining`
                            }
                        </p>
                        <p className="text-sm opacity-90">
                            {isExpired 
                                ? `Due date was ${envelope.dueDate}` 
                                : `Target: ${envelope.dueDate}`
                            }
                        </p>
                    </div>
                    {isExpired && (
                        <button 
                            onClick={handleArchive}
                            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-lg shadow-sm"
                        >
                            Archive
                        </button>
                    )}
                </div>
            )}

            {/* Alert Banner for Budget */}
            {percent > envelope.alertThreshold && (
                <div className="flex items-center gap-3 bg-warning/10 text-yellow-800 dark:text-yellow-200 p-4 rounded-xl mb-6">
                    <span className="material-symbols-outlined">warning</span>
                    <p className="font-medium text-sm">You're approaching your limit.</p>
                </div>
            )}

            {/* Big Numbers */}
            <div className="mb-6 px-2">
                <h2 className="text-4xl font-bold mb-1">€{remaining.toFixed(2)} left</h2>
                <p className="text-slate-500">of €{envelope.budget.toFixed(2)}</p>
                
                <div className="mt-4">
                    <div className="flex justify-between text-sm font-medium mb-2 text-slate-500">
                        <span>{percent.toFixed(0)}% spent</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-3 rounded-full overflow-hidden">
                        <div 
                            className={`h-full rounded-full ${percent > 100 ? 'bg-danger' : 'bg-warning'}`} 
                            style={{ width: `${Math.min(percent, 100)}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Transactions List */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-bold text-lg">Transactions</h3>
                    <button className="text-primary text-sm font-medium">View All</button>
                </div>
                <div>
                    {envTransactions.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No transactions yet.</div>
                    ) : (
                        envTransactions.map(t => (
                            <div key={t.id} className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700 last:border-0">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500">
                                        <span className="material-symbols-outlined">store</span>
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 dark:text-slate-200">{t.merchant}</p>
                                        <p className="text-xs text-slate-500">{t.date}</p>
                                    </div>
                                </div>
                                <span className="font-bold text-slate-800 dark:text-slate-200">-€{t.amount.toFixed(2)}</span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Savings Goal Linked */}
            {envelope.savingsGoal && (
                <div className="mt-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <h3 className="font-bold text-lg">Savings Goal</h3>
                            <p className="text-xs text-slate-500">Linked to this envelope</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-500">
                             <span className="material-symbols-outlined">savings</span>
                        </div>
                    </div>
                    <div className="flex justify-between text-sm font-medium mb-2">
                        <span>€{envelope.savingsGoal.current} / €{envelope.savingsGoal.target}</span>
                        <span>{((envelope.savingsGoal.current/envelope.savingsGoal.target)*100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(envelope.savingsGoal.current/envelope.savingsGoal.target)*100}%` }}></div>
                    </div>
                </div>
            )}
        </div>
        
        {/* FAB */}
        <div className="fixed bottom-24 right-6 md:absolute md:bottom-6 md:right-6">
            <button className="w-14 h-14 bg-primary rounded-full shadow-lg flex items-center justify-center text-white hover:bg-primary-dark transition-colors">
                <span className="material-symbols-outlined text-3xl">add</span>
            </button>
        </div>
    </Layout>
  );
};