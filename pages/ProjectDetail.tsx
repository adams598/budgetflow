import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute } from '../types';

export const ProjectDetail = () => {
  const { projects, cards, routeParams, navigate } = useBudget();
  const project = projects.find(p => p.id === routeParams.id);
  
  const [timelineOpen, setTimelineOpen] = useState(true);
  const [envelopesOpen, setEnvelopesOpen] = useState(true);

  if (!project) return <Layout><div className="p-6">Project not found</div></Layout>;

  // Filter cards linked to this project
  const projectCards = cards.filter(c => c.projectId === project.id);

  return (
    <Layout>
      <div className="p-4 pb-24">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6 sticky top-0 bg-background-light dark:bg-background-dark py-2 z-10">
            <button onClick={() => navigate(AppRoute.PROJECTS)} className="p-2 -ml-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <h1 className="text-xl font-bold flex-1 text-center">{project.name}</h1>
            <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5">
                <span className="material-symbols-outlined">more_vert</span>
            </button>
        </div>

        {/* Progress Card */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm mb-6">
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold">Overall Progress</h3>
                <span className="font-bold text-sm">€{project.spent.toLocaleString()} / €{project.budget.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 h-3 rounded-full overflow-hidden mb-2">
                <div className="h-full bg-teal-400 rounded-full" style={{ width: `${(project.spent/project.budget)*100}%` }}></div>
            </div>
            {project.spent > project.budget && <p className="text-danger text-sm font-medium">Over Budget</p>}
        </div>

        {/* Participants */}
        <div className="mb-6">
            <h3 className="font-bold text-lg mb-3">Participants</h3>
            <div className="flex items-center">
                {project.members.map((m, i) => (
                    <img key={i} src={m.avatar} className={`w-10 h-10 rounded-full border-2 border-background-light dark:border-background-dark ${i > 0 ? '-ml-3' : ''}`} alt={m.name} />
                ))}
                <button className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 -ml-3 border-2 border-background-light dark:border-background-dark">
                    <span className="material-symbols-outlined">add</span>
                </button>
            </div>
        </div>

        {/* Linked Cards (US-031) */}
        <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-lg">Project Cards</h3>
                <button onClick={() => navigate(AppRoute.CARDS)} className="text-primary text-sm font-medium">Manage</button>
            </div>
            {projectCards.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-500 text-sm">
                    No cards linked to this project.
                </div>
            ) : (
                <div className="space-y-3">
                    {projectCards.map(c => (
                        <div key={c.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
                             <div className="flex items-center gap-3">
                                <div className={`w-10 h-8 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 shadow-sm`}></div>
                                <div>
                                    <p className="font-bold text-sm">{c.name}</p>
                                    <p className="text-xs text-slate-500">•••• {c.last4}</p>
                                </div>
                             </div>
                             <div className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {c.status}
                             </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Timeline Accordion */}
        <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden mb-4 border border-slate-100 dark:border-slate-700">
            <button 
                onClick={() => setTimelineOpen(!timelineOpen)} 
                className="w-full flex justify-between items-center p-4 font-bold"
            >
                Timeline
                <span className={`material-symbols-outlined transition-transform ${timelineOpen ? 'rotate-180' : ''}`}>expand_more</span>
            </button>
            
            {timelineOpen && (
                <div className="px-4 pb-4">
                    <div className="space-y-6 pl-2 border-l-2 border-slate-200 dark:border-slate-700 ml-3 py-2">
                        {project.milestones.map((m) => (
                            <div key={m.id} className="relative pl-6">
                                <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 ${m.completed ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                                <h4 className={`font-bold ${m.completed ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>{m.title}</h4>
                                <p className="text-xs text-slate-400">{m.completed ? 'Completed' : 'Due'}: {m.date}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

         {/* Sub-Envelopes Accordion */}
         <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-700">
            <button 
                onClick={() => setEnvelopesOpen(!envelopesOpen)} 
                className="w-full flex justify-between items-center p-4 font-bold"
            >
                Sub-Envelopes
                <span className={`material-symbols-outlined transition-transform ${envelopesOpen ? 'rotate-180' : ''}`}>expand_more</span>
            </button>
            
            {envelopesOpen && (
                <div className="px-4 pb-4 space-y-4">
                    {project.subEnvelopes.map(se => (
                        <div key={se.id}>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="font-medium">{se.name}</span>
                                <span className="text-slate-500">€{se.spent} / €{se.budget}</span>
                            </div>
                             <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                <div className="h-full bg-teal-400 rounded-full" style={{ width: `${(se.spent/se.budget)*100}%` }}></div>
                            </div>
                        </div>
                    ))}
                    <button className="w-full py-2 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg text-slate-400 font-bold hover:border-primary hover:text-primary transition-colors">
                        + Add Sub-Envelope
                    </button>
                </div>
            )}
        </div>
      </div>
    </Layout>
  );
};