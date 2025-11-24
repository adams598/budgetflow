import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute } from '../types';
import { Button } from '../components/ui/Button';

export const MoneyPotDetail = () => {
  const { moneyPots, envelopes, cards, routeParams, navigate, addManualContribution } = useBudget();
  const pot = moneyPots.find(p => p.id === routeParams.id);
  
  // Share Modal State
  const [showShare, setShowShare] = useState(false);
  // Manual Add Modal State
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualMethod, setManualMethod] = useState<'cash'|'transfer'|'wero'>('transfer');

  if (!pot) return <Layout><div className="p-6">Money Pot not found</div></Layout>;

  const percent = pot.targetAmount > 0 ? (pot.currentAmount / pot.targetAmount) * 100 : 0;
  
  // Find linked entities
  const linkedEnv = envelopes.find(e => e.id === pot.linkedEnvelopeId);
  const linkedCard = cards.find(c => c.id === pot.linkedCardId);

  const handleShare = () => {
    if (navigator.share) {
        navigator.share({
            title: `Contribute to ${pot.name}`,
            text: `Join me in collecting money for ${pot.name}!`,
            url: `https://budgetflow.app/pot/${pot.id}`
        }).catch(console.error);
    } else {
        // Fallback or just open the modal to show details
        setShowShare(true);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!manualName || !manualAmount) return;
      await addManualContribution(pot.id, parseFloat(manualAmount), manualName, manualMethod);
      setShowManualAdd(false);
      setManualName('');
      setManualAmount('');
  };

  const CopyToClipboard = ({ text, label }: { text: string, label: string }) => {
      const [copied, setCopied] = useState(false);
      const handleCopy = () => {
          navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
      };
      return (
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700">
              <div className="overflow-hidden">
                  <p className="text-xs text-slate-500 uppercase">{label}</p>
                  <p className="font-mono text-sm truncate">{text}</p>
              </div>
              <button onClick={handleCopy} className="text-primary p-2">
                  <span className="material-symbols-outlined">{copied ? 'check' : 'content_copy'}</span>
              </button>
          </div>
      );
  };

  return (
    <Layout>
        <div className="p-4 pb-24 h-full flex flex-col relative">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button onClick={() => navigate(AppRoute.MONEY_POTS)} className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <h1 className="text-xl font-bold truncate max-w-[200px]">{pot.name}</h1>
                <div className="flex gap-2">
                    <button onClick={() => setShowManualAdd(true)} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-slate-500" title="Add Manual Contribution">
                        <span className="material-symbols-outlined">playlist_add</span>
                    </button>
                    <button onClick={() => setShowShare(true)} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-primary">
                        <span className="material-symbols-outlined">share</span>
                    </button>
                </div>
            </div>

            {/* Main Info */}
            <div className="text-center mb-6">
                <p className="text-slate-500 mb-6 px-4">{pot.description || "No description provided."}</p>
                <h2 className="text-5xl font-bold mb-2">€{pot.currentAmount.toLocaleString()}</h2>
                <p className="text-sm text-slate-500 mb-6">Goal: €{pot.targetAmount.toLocaleString()}</p>
                
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-4 rounded-full overflow-hidden relative">
                    <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${Math.min(percent, 100)}%` }}></div>
                </div>
                <p className="text-right text-xs font-bold text-primary mt-1">{percent.toFixed(0)}%</p>
            </div>

            {/* Linked Info */}
            {(linkedEnv || linkedCard) && (
                <div className="mb-6 flex gap-3 overflow-x-auto pb-2">
                    {linkedEnv && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm border border-blue-100 dark:border-blue-800 whitespace-nowrap">
                            <span className="material-symbols-outlined text-sm">mail</span>
                            <span>Linked to: <strong>{linkedEnv.name}</strong></span>
                        </div>
                    )}
                    {linkedCard && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg text-sm border border-purple-100 dark:border-purple-800 whitespace-nowrap">
                            <span className="material-symbols-outlined text-sm">credit_card</span>
                            <span>Linked to: <strong>{linkedCard.name}</strong></span>
                        </div>
                    )}
                </div>
            )}

            {/* Contributors */}
            <div className="flex-1">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold">Recent Contributors</h3>
                    <button className="text-primary text-sm font-medium">View All</button>
                </div>

                <div className="space-y-4">
                    {pot.contributions.length === 0 ? (
                        <p className="text-slate-500 text-center py-4">Be the first to contribute!</p>
                    ) : (
                        pot.contributions.slice(0, 5).map(c => (
                            <div key={c.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <img src={c.avatar || `https://ui-avatars.com/api/?name=${c.contributorName}&background=random`} className="w-10 h-10 rounded-full" alt={c.contributorName} />
                                        {c.method && c.method !== 'internal' && (
                                            <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-800 rounded-full p-0.5 shadow-sm">
                                                <span className="material-symbols-outlined text-[12px] text-slate-500">
                                                    {c.method === 'cash' ? 'payments' : c.method === 'wero' ? 'bolt' : 'account_balance'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm">{c.contributorName}</p>
                                        <p className="text-xs text-slate-500">{c.method === 'internal' ? 'Via BudgetFlow' : `Via ${c.method || 'External'}`}</p>
                                    </div>
                                </div>
                                <span className="font-bold">€{c.amount}</span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Contribute Button */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 md:relative md:border-0 md:bg-transparent">
                 <Button fullWidth onClick={() => navigate(AppRoute.MONEY_POT_CONTRIBUTE, { id: pot.id })}>
                    Contribute (My Budget)
                 </Button>
            </div>

            {/* Share / Info Modal */}
            {showShare && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom">
                         <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold">Share & Contribute</h2>
                            <button onClick={() => setShowShare(false)} className="p-2 rounded-full bg-slate-100 dark:bg-slate-700">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        
                        <p className="text-sm text-slate-500 mb-6">Share this pot with friends. They can contribute via Bank Transfer or Wero/Paylib using the details below.</p>
                        
                        <div className="space-y-4 mb-6">
                            <CopyToClipboard label="Share Link" text={`https://budgetflow.app/pot/${pot.id}`} />
                            {pot.iban && <CopyToClipboard label="IBAN (Virement)" text={pot.iban} />}
                            {pot.weroPhone && <CopyToClipboard label="Wero / Paylib" text={pot.weroPhone} />}
                        </div>

                        <Button fullWidth onClick={() => { 
                             if (navigator.share) {
                                navigator.share({
                                    title: `Contribute to ${pot.name}`,
                                    text: `Here are the details for the money pot: \nIBAN: ${pot.iban}\nWero: ${pot.weroPhone}`,
                                    url: `https://budgetflow.app/pot/${pot.id}`
                                }).catch(console.error);
                            }
                        }}>
                            Open System Share
                        </Button>
                    </div>
                </div>
            )}

            {/* Manual Add Modal */}
            {showManualAdd && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom">
                         <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold">Add Manual Entry</h2>
                            <button onClick={() => setShowManualAdd(false)} className="p-2 rounded-full bg-slate-100 dark:bg-slate-700">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 mb-4">Use this if someone paid you back in cash or sent a transfer outside the app.</p>
                        
                        <form onSubmit={handleManualSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Contributor Name</label>
                                <input 
                                    type="text" 
                                    className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                                    placeholder="e.g. John Doe"
                                    value={manualName}
                                    onChange={e => setManualName(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Amount (€)</label>
                                <input 
                                    type="number" 
                                    className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                                    placeholder="20"
                                    value={manualAmount}
                                    onChange={e => setManualAmount(e.target.value)}
                                    required
                                />
                            </div>
                             <div>
                                <label className="block text-sm font-medium mb-1">Method</label>
                                <select 
                                    className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                    value={manualMethod}
                                    onChange={e => setManualMethod(e.target.value as any)}
                                >
                                    <option value="transfer">Bank Transfer (Virement)</option>
                                    <option value="wero">Wero / Paylib</option>
                                    <option value="cash">Cash</option>
                                </select>
                            </div>
                            <Button type="submit" fullWidth className="mt-2">Add Contribution</Button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    </Layout>
  );
};