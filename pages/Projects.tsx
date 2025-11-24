import React, { useState } from 'react';
import { useBudget } from '../context/BudgetContext';
import { Layout } from '../components/Layout';
import { AppRoute, Project } from '../types';
import { Button } from '../components/ui/Button';

export const Projects = () => {
  const { projects, navigate, addProject, updateProject, deleteProject } = useBudget();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Filter State
  const [activeTab, setActiveTab] = useState<'ongoing' | 'completed'>('ongoing');

  // Form State
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<Project['status']>('ongoing');

  const resetForm = () => {
    setName('');
    setDesc('');
    setBudget('');
    setDeadline('');
    setStatus('ongoing');
    setEditingId(null);
    setShowModal(false);
  }

  const handleOpenCreate = () => {
    resetForm();
    setShowModal(true);
  }

  const handleOpenEdit = (e: React.MouseEvent, p: Project) => {
    e.stopPropagation();
    setEditingId(p.id);
    setName(p.name);
    setDesc(p.description || '');
    setBudget(p.budget.toString());
    setDeadline(p.deadline || '');
    setStatus(p.status);
    setShowModal(true);
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if(window.confirm("Are you sure you want to delete this project?")) {
        await deleteProject(id);
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
        const original = projects.find(p => p.id === editingId);
        if (original) {
            await updateProject({
                ...original,
                name,
                description: desc,
                budget: parseFloat(budget),
                deadline,
                status
            });
        }
    } else {
        await addProject({
            name,
            description: desc,
            budget: parseFloat(budget),
            spent: 0,
            status,
            deadline,
            members: [],
            milestones: [],
            subEnvelopes: []
        });
    }
    resetForm();
  }

  const filteredProjects = projects.filter(p => 
      activeTab === 'ongoing' ? p.status === 'ongoing' : (p.status === 'completed' || p.status === 'archived')
  );

  return (
    <Layout>
      <div className="p-4">
        <header className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Projects</h1>
            <button 
                onClick={handleOpenCreate}
                className="bg-primary text-white p-2 rounded-lg flex items-center gap-2 pr-4 shadow-lg shadow-primary/30"
            >
                <span className="material-symbols-outlined">add</span>
                <span className="font-bold">New</span>
            </button>
        </header>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
            <button 
                onClick={() => setActiveTab('ongoing')}
                className={`flex-1 pb-3 border-b-2 font-bold transition-colors ${activeTab === 'ongoing' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
            >
                Ongoing
            </button>
            <button 
                onClick={() => setActiveTab('completed')}
                className={`flex-1 pb-3 border-b-2 font-bold transition-colors ${activeTab === 'completed' ? 'border-primary text-primary' : 'border-transparent text-slate-500'}`}
            >
                Completed
            </button>
        </div>

        <div className="space-y-4">
            {filteredProjects.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                    <p>No {activeTab} projects found.</p>
                </div>
            ) : (
                filteredProjects.map(project => {
                    const percent = project.budget > 0 ? (project.spent / project.budget) * 100 : 0;
                    return (
                        <div 
                            key={project.id} 
                            onClick={() => navigate(AppRoute.PROJECT_DETAIL, { id: project.id })}
                            className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer relative group"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="font-bold text-lg">{project.name}</h3>
                                    {project.description && <p className="text-xs text-slate-500 line-clamp-1">{project.description}</p>}
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={(e) => handleOpenEdit(e, project)}
                                        className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-700 hover:bg-primary/10 hover:text-primary flex items-center justify-center transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-lg">edit</span>
                                    </button>
                                    <button 
                                        onClick={(e) => handleDelete(e, project.id)}
                                        className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-700 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-lg">delete</span>
                                    </button>
                                </div>
                            </div>

                            <div className="mb-2">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="font-bold">€{project.spent.toLocaleString()} <span className="text-slate-400 font-normal">/ €{project.budget.toLocaleString()}</span></span>
                                    <span className={`font-bold ${percent > 100 ? 'text-danger' : 'text-slate-500'}`}>{percent.toFixed(0)}%</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${percent > 100 ? 'bg-danger' : 'bg-warning'}`} style={{ width: `${Math.min(percent, 100)}%` }}></div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center gap-2 text-slate-500 text-sm">
                                    <span className="material-symbols-outlined text-lg">calendar_today</span>
                                    <span>{project.deadline ? `Due ${project.deadline}` : 'No deadline'}</span>
                                </div>
                                <div className="flex -space-x-2">
                                    {project.members.slice(0, 3).map((m, i) => (
                                        <img key={i} src={m.avatar} alt={m.name} className="w-6 h-6 rounded-full border-2 border-white dark:border-slate-800" />
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                })
            )}
        </div>

        {/* Modal */}
        {showModal && (
             <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4">
             <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 animate-in slide-in-from-bottom">
                 <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Project' : 'New Project'}</h2>
                 <form onSubmit={handleSave} className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium mb-1">Project Name</label>
                         <input 
                             type="text" 
                             className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                             placeholder="e.g. Summer Vacation"
                             value={name}
                             onChange={e => setName(e.target.value)}
                             required
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium mb-1">Total Budget (€)</label>
                         <input 
                             type="number" 
                             className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                             placeholder="2000"
                             value={budget}
                             onChange={e => setBudget(e.target.value)}
                             required
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                         <textarea 
                             className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 resize-none h-20" 
                             placeholder="Details about this project..."
                             value={desc}
                             onChange={e => setDesc(e.target.value)}
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium mb-1">Deadline (Optional)</label>
                         <input 
                             type="date" 
                             className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900" 
                             value={deadline}
                             onChange={e => setDeadline(e.target.value)}
                         />
                     </div>

                     {editingId && (
                         <div>
                            <label className="block text-sm font-medium mb-1">Status</label>
                            <select 
                                className="w-full p-3 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                                value={status}
                                onChange={e => setStatus(e.target.value as any)}
                            >
                                <option value="ongoing">Ongoing</option>
                                <option value="completed">Completed</option>
                                <option value="archived">Archived</option>
                            </select>
                         </div>
                     )}

                     <div className="flex gap-3 mt-6">
                         <Button type="button" variant="secondary" fullWidth onClick={resetForm}>Cancel</Button>
                         <Button type="submit" fullWidth>{editingId ? 'Save Changes' : 'Create Project'}</Button>
                     </div>
                 </form>
             </div>
         </div>
        )}
      </div>
    </Layout>
  );
};