import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute } from '../types';
import { Button } from '../components/ui/Button';

export const MoneyPotContribute = () => {
  const { moneyPots, envelopes, cards, routeParams, navigate, contributeToPot } = useBudget();
  const pot = moneyPots.find(p => p.id === routeParams.id);
  
  const [amount, setAmount] = useState<string>('20');
  const [sourceType, setSourceType] = useState<'envelope' | 'card'>('envelope');
  const [selectedSourceId, setSelectedSourceId] = useState<string>('');

  if (!pot) return <Layout><div className="p-6">Pot not found</div></Layout>;

  const handleContribute = async () => {
      if (!amount || !selectedSourceId) return;
      
      const envId = sourceType === 'envelope' ? selectedSourceId : null;
      const cardId = sourceType === 'card' ? selectedSourceId : null;

      await contributeToPot(pot.id, parseFloat(amount), envId, cardId);
      navigate(AppRoute.MONEY_POT_DETAIL, { id: pot.id });
  };

  // Pre-select first available source
  React.useEffect(() => {
      if (!selectedSourceId) {
          if (envelopes.length > 0) {
              setSourceType('envelope');
              setSelectedSourceId(envelopes[0].id);
          } else if (cards.length > 0) {
              setSourceType('card');
              setSelectedSourceId(cards[0].id);
          }
      }
  }, [envelopes, cards, selectedSourceId]);

  return (
    <Layout>
        <div className="p-4 pb-24 max-w-md mx-auto">
            <header className="flex items-center gap-4 mb-8">
                <button onClick={() => navigate(AppRoute.MONEY_POT_DETAIL, { id: pot.id })}>
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <h1 className="text-xl font-bold">Contribute</h1>
                <div className="w-6"></div>
            </header>

            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">{pot.name}</h2>
                <p className="text-slate-500">Amount to contribute</p>
                <div className="flex items-center justify-center gap-2 mt-4">
                     <span className="text-4xl font-bold">€</span>
                     <input 
                        type="number" 
                        value={amount} 
                        onChange={e => setAmount(e.target.value)}
                        className="text-4xl font-bold bg-transparent w-32 text-center outline-none border-b-2 border-slate-200 dark:border-slate-700 focus:border-primary"
                     />
                </div>
                <div className="flex justify-center gap-3 mt-4">
                    {[10, 20, 50].map(val => (
                        <button 
                            key={val} 
                            onClick={() => setAmount(val.toString())}
                            className={`px-4 py-1 rounded-full border ${amount === val.toString() ? 'bg-primary text-white border-primary' : 'border-slate-200 dark:border-slate-700'}`}
                        >
                            €{val}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-8">
                <p className="font-bold mb-4">From which source?</p>
                
                <div className="space-y-3">
                    {/* Envelope Option */}
                    <div 
                        onClick={() => setSourceType('envelope')}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-colors ${sourceType === 'envelope' ? 'border-primary bg-primary/5' : 'border-slate-100 dark:border-slate-700'}`}
                    >
                        <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-500">
                                    <span className="material-symbols-outlined">mail</span>
                                </div>
                                <span className="font-bold">Envelope</span>
                             </div>
                             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${sourceType === 'envelope' ? 'border-primary' : 'border-slate-300'}`}>
                                 {sourceType === 'envelope' && <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>}
                             </div>
                        </div>
                        {sourceType === 'envelope' && (
                             <select 
                                value={selectedSourceId} 
                                onChange={e => setSelectedSourceId(e.target.value)}
                                onClick={e => e.stopPropagation()}
                                className="w-full mt-2 p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-sm"
                             >
                                 {envelopes.map(e => (
                                     <option key={e.id} value={e.id}>{e.name} (€{ (e.budget - e.spent).toFixed(2) } available)</option>
                                 ))}
                                 {envelopes.length === 0 && <option value="">No envelopes available</option>}
                             </select>
                        )}
                    </div>

                    {/* Virtual Card Option */}
                    <div 
                        onClick={() => setSourceType('card')}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-colors ${sourceType === 'card' ? 'border-primary bg-primary/5' : 'border-slate-100 dark:border-slate-700'}`}
                    >
                        <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-500">
                                    <span className="material-symbols-outlined">credit_card</span>
                                </div>
                                <span className="font-bold">Virtual Card</span>
                             </div>
                             <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${sourceType === 'card' ? 'border-primary' : 'border-slate-300'}`}>
                                 {sourceType === 'card' && <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>}
                             </div>
                        </div>
                        {sourceType === 'card' && (
                             <select 
                                value={selectedSourceId} 
                                onChange={e => setSelectedSourceId(e.target.value)}
                                onClick={e => e.stopPropagation()}
                                className="w-full mt-2 p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-sm"
                             >
                                 {cards.map(c => (
                                     <option key={c.id} value={c.id}>{c.name} (Ends {c.last4})</option>
                                 ))}
                                 {cards.length === 0 && <option value="">No cards available</option>}
                             </select>
                        )}
                    </div>
                </div>
            </div>

            <Button fullWidth onClick={handleContribute}>
                Confirm Contribution of €{amount}
            </Button>
        </div>
    </Layout>
  );
};