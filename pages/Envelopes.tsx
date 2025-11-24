import React, { useState, useRef } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute, Envelope } from '../types';
import { Button } from '../components/ui/Button';

// Internal Swipeable Component with Mouse & Touch support
const SwipeableEnvelopeCard = ({ children, onEdit, onDelete, onClick, className = "" }: any) => {
    const [offset, setOffset] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const startXRef = useRef(0);
    const currentOffsetRef = useRef(0);

    const handleStart = (clientX: number) => {
        setIsDragging(true);
        startXRef.current = clientX;
    };

    const handleMove = (clientX: number) => {
        if (!isDragging) return;
        const diff = clientX - startXRef.current;
        // Limit swipe to left, max -160px
        if (diff < 0 && diff > -160) {
            setOffset(diff);
            currentOffsetRef.current = diff;
        }
    };

    const handleEnd = () => {
        setIsDragging(false);
        // Snap threshold
        if (currentOffsetRef.current < -60) {
            setOffset(-140);
            currentOffsetRef.current = -140;
        } else {
            setOffset(0);
            currentOffsetRef.current = 0;
        }
    };

    // Touch handlers
    const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX);
    const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX);
    const onTouchEnd = () => handleEnd();

    // Mouse handlers
    const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX);
    const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX);
    const onMouseUp = () => handleEnd();
    const onMouseLeave = () => { if(isDragging) handleEnd(); };

    const handleClick = (e: React.MouseEvent) => {
        // If snapped open, close it instead of navigating
        if (offset !== 0) {
            e.stopPropagation();
            setOffset(0);
            currentOffsetRef.current = 0;
        } else {
            onClick();
        }
    };

    return (
        <div className={`relative rounded-2xl select-none ${className}`}>
             {/* Actions Background */}
             <div className="absolute inset-y-0 right-0 flex w-[140px] z-0 rounded-r-2xl overflow-hidden">
                 <button 
                    onClick={(e) => { e.stopPropagation(); onEdit(); setOffset(0); currentOffsetRef.current = 0; }} 
                    className="flex-1 bg-primary hover:bg-primary-dark text-white flex items-center justify-center transition-colors"
                 >
                    <span className="material-symbols-outlined">edit</span>
                 </button>
                 <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(); setOffset(0); currentOffsetRef.current = 0; }} 
                    className="flex-1 bg-danger hover:bg-red-700 text-white flex items-center justify-center transition-colors"
                 >
                    <span className="material-symbols-outlined">delete</span>
                 </button>
             </div>
             
             {/* Foreground Card */}
             <div 
                className="relative bg-white dark:bg-slate-800 z-10 transition-transform duration-200 ease-out h-full border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm hover:shadow-md overflow-hidden cursor-grab active:cursor-grabbing"
                style={{ transform: `translateX(${offset}px)` }}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseLeave}
                onClick={handleClick}
             >
                {children}
             </div>
        </div>
    );
};

export const Envelopes = () => {
  const { envelopes, categories, navigate, addEnvelope, updateEnvelope, deleteEnvelope } = useBudget();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'permanent' | 'one-off' | 'expiring'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('');
  const [catId, setCatId] = useState('');
  const [type, setType] = useState<'permanent' | 'one-off'>('permanent');
  const [dueDate, setDueDate] = useState('');

  const resetForm = () => {
    setName('');
    setBudget('');
    setCatId('');
    setDueDate('');
    setType('permanent');
    setEditingId(null);
    setShowModal(false);
  };

  const handleOpenCreate = () => {
      resetForm();
      setShowModal(true);
  };

  const handleOpenEdit = (env: Envelope) => {
      setEditingId(env.id);
      setName(env.name);
      setBudget(env.budget.toString());
      setCatId(env.categoryId);
      setType(env.type);
      setDueDate(env.dueDate || '');
      setShowModal(true);
  };

  const handleDelete = async (id: string) => {
      if (window.confirm("Are you sure you want to delete this envelope? This action cannot be undone.")) {
          await deleteEnvelope(id);
      }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!name || !budget || !catId) return;

    if (editingId) {
        // Update existing
        const original = envelopes.find(e => e.id === editingId);
        if (original) {
            await updateEnvelope({
                ...original,
                name,
                categoryId: catId,
                budget: parseFloat(budget),
                type,
                dueDate: type === 'one-off' ? dueDate : undefined,
            });
        }
    } else {
        // Create new
        await addEnvelope({
            name,
            categoryId: catId,
            budget: parseFloat(budget),
            spent: 0,
            type,
            dueDate: type === 'one-off' ? dueDate : undefined,
            alertThreshold: 80, // Default to 80% (US-015)
            savingsGoal: undefined
        });
    }

    resetForm();
  };

  const filteredEnvelopes = envelopes.filter(e => {
      if (filter === 'all') return true;
      if (filter === 'expiring') {
          if (!e.dueDate) return false;
          const today = new Date();
          today.setHours(0,0,0,0);
          const due = new Date(e.dueDate);
          due.setHours(0,0,0,0);
          const diffTime = due.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          // Show envelopes due within the next 30 days (0 to 30)
          return diffDays >= 0 && diffDays <= 30;
      }
      return e.type === filter;
  });

  return (
    <Layout>
        <div className="p-4">
            <header className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Envelopes</h1>
                <button 
                    onClick={handleOpenCreate}
                    className="bg-primary text-white p-2 rounded-lg flex items-center gap-2 pr-4 shadow-lg shadow-primary/30 active:scale-95 transition-transform"
                >
                    <span className="material-symbols-outlined">add</span>
                    <span className="font-bold">New</span>
                </button>
            </header>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 no-scrollbar">
                <button 
                    onClick={() => setFilter('all')} 
                    className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${filter === 'all' ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'bg-white dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'}`}
                >
                    All
                </button>
                <button 
                    onClick={() => setFilter('permanent')}
                    className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap flex items-center gap-2 transition-colors ${filter === 'permanent' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'}`}
                >
                    <span className="material-symbols-outlined text-[16px]">autorenew</span>
                    Monthly
                </button>
                <button 
                    onClick={() => setFilter('one-off')}
                    className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap flex items-center gap-2 transition-colors ${filter === 'one-off' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'}`}
                >
                    <span className="material-symbols-outlined text-[16px]">flag</span>
                    One-off
                </button>
                <button 
                    onClick={() => setFilter('expiring')}
                    className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap flex items-center gap-2 transition-colors ${filter === 'expiring' ? 'bg-orange-500 text-white' : 'bg-white dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'}`}
                >
                    <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
                    Expiring Soon
                </button>
            </div>

            {filteredEnvelopes.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                    <span className="material-symbols-outlined text-4xl mb-2">filter_list_off</span>
                    <p>No envelopes found.</p>
                    {envelopes.length === 0 && <p className="text-sm">Create one to start budgeting!</p>}
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {filteredEnvelopes.map(env => {
                        const percent = env.budget > 0 ? (env.spent / env.budget) * 100 : 0;
                        const statusColor = percent > 100 ? 'bg-danger' : percent > 85 ? 'bg-warning' : 'bg-primary';
                        const textColor = percent > 100 ? 'text-danger' : percent > 85 ? 'text-warning' : 'text-primary';

                        return (
                            <SwipeableEnvelopeCard
                                key={env.id}
                                onEdit={() => handleOpenEdit(env)}
                                onDelete={() => handleDelete(env.id)}
                                onClick={() => navigate(AppRoute.ENVELOPE_DETAIL, { id: env.id })}
                            >
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-full ${statusColor}/10 flex items-center justify-center ${textColor}`}>
                                                <span className="material-symbols-outlined">mail</span>
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg">{env.name}</h3>
                                                <div className="flex items-center gap-1">
                                                    <span className={`material-symbols-outlined text-[14px] ${env.type === 'permanent' ? 'text-blue-500' : 'text-purple-500'}`}>
                                                        {env.type === 'permanent' ? 'autorenew' : 'flag'}
                                                    </span>
                                                    <span className="text-xs text-slate-500 uppercase font-medium">{env.type === 'permanent' ? 'Monthly' : 'One-off'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="material-symbols-outlined text-slate-400">chevron_right</span>
                                    </div>

                                    <div className="flex justify-between items-end mb-2">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-500">Spent</span>
                                            <span className="font-bold text-xl">€{env.spent.toFixed(0)}</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs text-slate-500">Budget</span>
                                            <span className="font-medium">€{env.budget}</span>
                                        </div>
                                    </div>

                                    <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${statusColor}`} style={{ width: `${Math.min(percent, 100)}%` }}></div>
                                    </div>
                                    
                                    {env.type === 'one-off' && env.dueDate && (
                                        <div className="mt-3 flex items-center gap-1 text-xs text-slate-400">
                                            <span className="material-symbols-outlined text-[14px]">event</span>
                                            <span>Due {env.dueDate}</span>
                                        </div>
                                    )}
                                </div>
                            </SwipeableEnvelopeCard>
                        );
                    })}
                </div>
            )}
        </div>

        {/* Create/Edit Envelope Modal */}
        {showModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom duration-300">
                    <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Envelope' : 'New Envelope'}</h2>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Name</label>
                            <input 
                                type="text" 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary outline-none" 
                                placeholder="e.g. Groceries"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Budget (€)</label>
                            <input 
                                type="number" 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary outline-none" 
                                placeholder="500"
                                value={budget}
                                onChange={e => setBudget(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Category</label>
                            <select 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary outline-none"
                                value={catId}
                                onChange={e => setCatId(e.target.value)}
                                required
                            >
                                <option value="">Select Category</option>
                                {categories.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="flex gap-4 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
                             <label className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-md cursor-pointer transition-all ${type === 'permanent' ? 'bg-white dark:bg-slate-600 shadow-sm font-medium text-blue-600' : 'text-slate-500'}`}>
                                <input 
                                    type="radio" 
                                    name="type" 
                                    checked={type === 'permanent'} 
                                    onChange={() => setType('permanent')}
                                    className="hidden"
                                />
                                <span className="material-symbols-outlined text-sm">autorenew</span>
                                <span className="text-sm">Monthly</span>
                             </label>
                             <label className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-md cursor-pointer transition-all ${type === 'one-off' ? 'bg-white dark:bg-slate-600 shadow-sm font-medium text-purple-600' : 'text-slate-500'}`}>
                                <input 
                                    type="radio" 
                                    name="type" 
                                    checked={type === 'one-off'} 
                                    onChange={() => setType('one-off')}
                                    className="hidden"
                                />
                                <span className="material-symbols-outlined text-sm">flag</span>
                                <span className="text-sm">One-off</span>
                             </label>
                        </div>
                        
                        {type === 'one-off' && (
                            <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                                <label className="block text-sm font-medium mb-1">Due Date</label>
                                <input 
                                    type="date" 
                                    className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-primary outline-none" 
                                    value={dueDate}
                                    onChange={e => setDueDate(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <div className="flex gap-3 mt-6">
                            <Button type="button" variant="secondary" fullWidth onClick={resetForm}>Cancel</Button>
                            <Button type="submit" fullWidth>{editingId ? 'Save Changes' : 'Create Envelope'}</Button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </Layout>
  );
};