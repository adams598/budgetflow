import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { VirtualCard } from '../types';

export const Cards = () => {
  const { cards, envelopes, projects, addCard, updateCard, deleteCard } = useBudget();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [cardName, setCardName] = useState('');
  const [linkType, setLinkType] = useState<'envelope' | 'project'>('envelope');
  const [linkEnvId, setLinkEnvId] = useState('');
  const [linkProjId, setLinkProjId] = useState('');
  const [design, setDesign] = useState<VirtualCard['design']>('gradient-1');
  const [status, setStatus] = useState<VirtualCard['status']>('active');

  const getGradient = (design: string) => {
    switch(design) {
        case 'gradient-1': return 'bg-gradient-to-br from-indigo-500 to-purple-600';
        case 'gradient-2': return 'bg-gradient-to-br from-blue-400 to-teal-400';
        case 'gradient-3': return 'bg-gradient-to-br from-rose-400 to-orange-300';
        default: return 'bg-slate-800';
    }
  }

  const resetForm = () => {
      setCardName('');
      setLinkType('envelope');
      setLinkEnvId('');
      setLinkProjId('');
      setDesign('gradient-1');
      setStatus('active');
      setEditingId(null);
      setShowModal(false);
  }

  const handleOpenCreate = () => {
      resetForm();
      setShowModal(true);
  }

  const handleOpenEdit = (card: VirtualCard) => {
      setEditingId(card.id);
      setCardName(card.name);
      
      if (card.projectId) {
          setLinkType('project');
          setLinkProjId(card.projectId);
          setLinkEnvId('');
      } else {
          setLinkType('envelope');
          setLinkEnvId(card.envelopeId || '');
          setLinkProjId('');
      }

      setDesign(card.design);
      setStatus(card.status);
      setShowModal(true);
  }

  const handleSaveCard = async (e: React.FormEvent) => {
      e.preventDefault();
      
      // Enforce mutual exclusivity
      const finalEnvId = linkType === 'envelope' ? (linkEnvId || undefined) : undefined;
      const finalProjId = linkType === 'project' ? (linkProjId || undefined) : undefined;

      if (editingId) {
          const original = cards.find(c => c.id === editingId);
          if (original) {
              await updateCard({
                  ...original,
                  name: cardName,
                  envelopeId: finalEnvId,
                  projectId: finalProjId,
                  design,
                  status
              });
          }
      } else {
          // Generate dummy card data (US-022)
          const last4 = Math.floor(1000 + Math.random() * 9000).toString();
          const expiry = "12/28";
          const cvv = Math.floor(100 + Math.random() * 900).toString();
          
          await addCard({
              name: cardName,
              last4,
              expiryDate: expiry,
              cvv,
              balance: 0, // In this model, balance refers to limit or allocated funds
              status: 'active',
              design,
              envelopeId: finalEnvId,
              projectId: finalProjId
          });
      }

      resetForm();
  }

  const handleDelete = async (id: string) => {
      if(window.confirm("Are you sure you want to delete this card?")) {
          await deleteCard(id);
      }
  }

  return (
    <Layout>
      <div className="p-4 pb-24">
        <header className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Virtual Cards</h1>
            <button 
                onClick={handleOpenCreate}
                className="bg-primary text-white p-2 rounded-lg flex items-center gap-2 pr-4 shadow-lg shadow-primary/30"
            >
                <span className="material-symbols-outlined">add_card</span>
                <span className="font-bold">New</span>
            </button>
        </header>

        <div className="space-y-6">
            {cards.map(card => {
                const linkedEnv = envelopes.find(e => e.id === card.envelopeId);
                const linkedProj = projects.find(p => p.id === card.projectId);
                
                return (
                <div key={card.id} className="relative group">
                    {/* Card Visual */}
                    <div className={`w-full aspect-[1.586] rounded-2xl shadow-xl p-6 flex flex-col justify-between text-white ${getGradient(card.design)} transition-transform transform hover:scale-[1.02]`}>
                        <div className="flex justify-between items-start">
                            <span className="font-bold text-lg tracking-wider">BudgetFlow</span>
                            <span className="material-symbols-outlined text-3xl opacity-80">contactless</span>
                        </div>
                        <div>
                            <div className="flex gap-4 mb-4">
                                <div className="w-12 h-8 bg-white/20 rounded-md"></div>
                            </div>
                            <p className="font-mono text-xl tracking-widest mb-2">•••• •••• •••• {card.last4}</p>
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-xs opacity-75 uppercase">Card Name</p>
                                    <p className="font-medium">{card.name}</p>
                                </div>
                                <span className="font-bold text-xl">VISA</span>
                            </div>
                        </div>
                    </div>
                    
                    {/* Card Controls */}
                    <div className="mt-4 bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                            <div>
                                <p className="text-sm text-slate-500">Linked to</p>
                                {linkedEnv && (
                                    <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                        <span className="material-symbols-outlined text-sm">mail</span>
                                        <p className="text-sm font-bold truncate max-w-[150px]">{linkedEnv.name}</p>
                                    </div>
                                )}
                                {linkedProj && (
                                    <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                                        <span className="material-symbols-outlined text-sm">rocket_launch</span>
                                        <p className="text-sm font-bold truncate max-w-[150px]">{linkedProj.name}</p>
                                    </div>
                                )}
                                {!linkedEnv && !linkedProj && <p className="text-sm font-bold text-slate-400">Unassigned</p>}
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${card.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {card.status}
                            </div>
                        </div>
                        <div className="flex justify-between">
                            <button className="flex flex-col items-center gap-1 text-slate-500 hover:text-primary">
                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                    <span className="material-symbols-outlined">lock</span>
                                </div>
                                <span className="text-xs">Freeze</span>
                            </button>
                             <button onClick={() => handleOpenEdit(card)} className="flex flex-col items-center gap-1 text-slate-500 hover:text-primary">
                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                    <span className="material-symbols-outlined">settings</span>
                                </div>
                                <span className="text-xs">Edit</span>
                            </button>
                             <button onClick={() => handleDelete(card.id)} className="flex flex-col items-center gap-1 text-slate-500 hover:text-red-500">
                                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                    <span className="material-symbols-outlined">delete</span>
                                </div>
                                <span className="text-xs">Delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            )})}
            {cards.length === 0 && <div className="text-center text-slate-500">No virtual cards created.</div>}
        </div>

        {/* Create/Edit Card Modal */}
        {showModal && (
             <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
             <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom">
                 <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Card' : 'Create Virtual Card'}</h2>
                 <form onSubmit={handleSaveCard} className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium mb-1">Card Name</label>
                         <input 
                             type="text" 
                             className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                             placeholder="e.g. Netflix Subscription"
                             value={cardName}
                             onChange={e => setCardName(e.target.value)}
                             required
                         />
                     </div>

                     <div>
                         <label className="block text-sm font-medium mb-2">Link Source</label>
                         <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg mb-3">
                             <button
                                type="button"
                                onClick={() => setLinkType('envelope')}
                                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${linkType === 'envelope' ? 'bg-white dark:bg-slate-600 shadow text-primary' : 'text-slate-500'}`}
                             >
                                 Envelope
                             </button>
                             <button
                                type="button"
                                onClick={() => setLinkType('project')}
                                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${linkType === 'project' ? 'bg-white dark:bg-slate-600 shadow text-primary' : 'text-slate-500'}`}
                             >
                                 Project
                             </button>
                         </div>

                         {linkType === 'envelope' ? (
                            <select 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                value={linkEnvId}
                                onChange={e => setLinkEnvId(e.target.value)}
                            >
                                <option value="">Select Envelope</option>
                                {envelopes.map(e => (
                                    <option key={e.id} value={e.id}>{e.name}</option>
                                ))}
                            </select>
                         ) : (
                            <select 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                value={linkProjId}
                                onChange={e => setLinkProjId(e.target.value)}
                            >
                                <option value="">Select Project</option>
                                {projects.filter(p => p.status === 'ongoing').map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                         )}
                     </div>
                     
                     {editingId && (
                         <div>
                            <label className="block text-sm font-medium mb-1">Status</label>
                            <select 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                value={status}
                                onChange={e => setStatus(e.target.value as any)}
                            >
                                <option value="active">Active</option>
                                <option value="frozen">Frozen</option>
                                <option value="closed">Closed</option>
                            </select>
                         </div>
                     )}

                     <div>
                        <label className="block text-sm font-medium mb-2">Card Design</label>
                        <div className="flex gap-2">
                            {['gradient-1', 'gradient-2', 'gradient-3'].map((d) => (
                                <button
                                    key={d}
                                    type="button" 
                                    onClick={() => setDesign(d as any)}
                                    className={`w-10 h-10 rounded-full ${getGradient(d)} ${design === d ? 'ring-2 ring-offset-2 ring-primary' : ''}`}
                                ></button>
                            ))}
                        </div>
                     </div>

                     <div className="flex gap-3 mt-6">
                         <Button type="button" variant="secondary" fullWidth onClick={resetForm}>Cancel</Button>
                         <Button type="submit" fullWidth>{editingId ? 'Save Changes' : 'Generate Card'}</Button>
                     </div>
                 </form>
             </div>
         </div>
        )}
      </div>
    </Layout>
  );
};