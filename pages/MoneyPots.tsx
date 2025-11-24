import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute } from '../types';
import { Button } from '../components/ui/Button';

export const MoneyPots = () => {
  const { moneyPots, envelopes, cards, navigate, user, addMoneyPot } = useBudget();
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  
  // Linking State
  const [linkedEnv, setLinkedEnv] = useState('');
  const [linkedCard, setLinkedCard] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
      e.preventDefault();
      await addMoneyPot({
          name,
          description,
          targetAmount: parseFloat(target),
          currentAmount: 0,
          deadline,
          ownerId: user?.id || 'unknown',
          participants: 1, // Self
          contributions: [],
          linkedEnvelopeId: linkedEnv || undefined,
          linkedCardId: linkedCard || undefined,
          iban: 'FR76 1234 5678 9012 3456 7890 123', // Mock IBAN
          weroPhone: '+33 6 12 34 56 78' // Mock Wero
      });
      setShowModal(false);
      setName('');
      setDescription('');
      setTarget('');
      setDeadline('');
      setLinkedEnv('');
      setLinkedCard('');
  };

  return (
    <Layout>
        <div className="p-4 pb-24">
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Money Pots</h1>
                <button 
                    onClick={() => setShowModal(true)}
                    className="bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                >
                    <span className="material-symbols-outlined">add</span>
                </button>
            </header>

            <div className="space-y-4">
                {moneyPots.length === 0 ? (
                     <div className="text-center py-10 text-slate-500">
                        <span className="material-symbols-outlined text-4xl mb-2">savings</span>
                        <p>No money pots yet.</p>
                        <p className="text-sm">Create one for a gift, trip, or event!</p>
                    </div>
                ) : (
                    moneyPots.map(pot => {
                         const percent = pot.targetAmount > 0 ? (pot.currentAmount / pot.targetAmount) * 100 : 0;
                         return (
                            <div 
                                key={pot.id} 
                                onClick={() => navigate(AppRoute.MONEY_POT_DETAIL, { id: pot.id })}
                                className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:shadow-md transition-shadow"
                            >
                                {/* Banner - Random gradient based on ID length or similar */}
                                <div className={`h-24 ${pot.id.length % 2 === 0 ? 'bg-gradient-to-r from-orange-400 to-pink-500' : 'bg-gradient-to-r from-cyan-400 to-blue-500'} relative`}>
                                    <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[14px]">card_giftcard</span>
                                        <span>Pot</span>
                                    </div>
                                    {(pot.linkedEnvelopeId || pot.linkedCardId) && (
                                        <div className="absolute bottom-2 left-4 text-white/80 text-xs flex items-center gap-1">
                                            <span className="material-symbols-outlined text-[14px]">link</span>
                                            <span>Linked</span>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-lg">{pot.name}</h3>
                                        {pot.deadline && <span className="text-xs text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-lg">Due {pot.deadline}</span>}
                                    </div>
                                    
                                    <div className="flex justify-between text-sm mb-1 mt-4">
                                        <span className="font-bold">€{pot.currentAmount.toLocaleString()} <span className="text-slate-400 font-normal">/ €{pot.targetAmount.toLocaleString()}</span></span>
                                        <span className="font-bold text-primary">{percent.toFixed(0)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden mb-4">
                                        <div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(percent, 100)}%` }}></div>
                                    </div>

                                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                                        <span className="material-symbols-outlined text-[16px]">group</span>
                                        <span>{pot.participants} participants</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Create Modal */}
             {showModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom">
                        <div className="flex items-center gap-2 mb-4">
                            <button onClick={() => setShowModal(false)}><span className="material-symbols-outlined">arrow_back</span></button>
                            <h2 className="text-xl font-bold">New Money Pot</h2>
                        </div>
                        <form onSubmit={handleCreate} className="space-y-4 max-h-[70vh] overflow-y-auto">
                            <div>
                                <label className="block text-sm font-medium mb-1">Name</label>
                                <input 
                                    type="text" 
                                    className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                                    placeholder="e.g. Birthday Gift for Marie"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                                <textarea 
                                    className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 resize-none h-20" 
                                    placeholder="For her 30th birthday..."
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium mb-1">Target (€)</label>
                                    <input 
                                        type="number" 
                                        className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                                        placeholder="200"
                                        value={target}
                                        onChange={e => setTarget(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-sm font-medium mb-1">Deadline</label>
                                    <input 
                                        type="date" 
                                        className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                                        value={deadline}
                                        onChange={e => setDeadline(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                                <h3 className="text-sm font-bold mb-3">Link to Budget (Optional)</h3>
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-medium mb-1 text-slate-500">Associated Envelope</label>
                                        <select 
                                            value={linkedEnv}
                                            onChange={e => setLinkedEnv(e.target.value)}
                                            className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                        >
                                            <option value="">None</option>
                                            {envelopes.map(e => (
                                                <option key={e.id} value={e.id}>{e.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium mb-1 text-slate-500">Associated Virtual Card</label>
                                        <select 
                                            value={linkedCard}
                                            onChange={e => setLinkedCard(e.target.value)}
                                            className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                        >
                                            <option value="">None</option>
                                            {cards.map(c => (
                                                <option key={c.id} value={c.id}>{c.name} ({c.last4})</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <Button type="submit" fullWidth className="mt-4">Create Pot</Button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    </Layout>
  );
};