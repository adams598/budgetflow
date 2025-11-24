import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Category, Envelope, Project, VirtualCard, Transaction, AppRoute, MoneyPot, Contribution } from '../types';
import { dbService } from '../services/db';

interface BudgetContextType {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  categories: Category[];
  envelopes: Envelope[];
  projects: Project[];
  cards: VirtualCard[];
  transactions: Transaction[];
  moneyPots: MoneyPot[];
  currentRoute: AppRoute;
  navigate: (route: AppRoute, params?: any) => void;
  routeParams: any;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  
  // Actions
  login: (email: string, password?: string) => Promise<void>;
  register: (userData: Partial<User>) => Promise<void>;
  updateUserProfile: (user: User) => Promise<void>;
  logout: () => void;
  addTransaction: (t: Omit<Transaction, 'id'>) => Promise<void>;
  
  addEnvelope: (e: Omit<Envelope, 'id'>) => Promise<void>;
  updateEnvelope: (e: Envelope) => Promise<void>;
  deleteEnvelope: (id: string) => Promise<void>;
  
  addProject: (p: Omit<Project, 'id'>) => Promise<void>;
  updateProject: (p: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  addCard: (c: Omit<VirtualCard, 'id'>) => Promise<void>;
  updateCard: (c: VirtualCard) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;

  addMoneyPot: (p: Omit<MoneyPot, 'id'>) => Promise<void>;
  updateMoneyPot: (p: MoneyPot) => Promise<void>;
  deleteMoneyPot: (id: string) => Promise<void>;
  contributeToPot: (potId: string, amount: number, sourceEnvId: string | null, sourceCardId: string | null) => Promise<void>;
  addManualContribution: (potId: string, amount: number, contributorName: string, method: 'cash' | 'transfer' | 'wero') => Promise<void>;
  
  resetData: () => void;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

export const BudgetProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [envelopes, setEnvelopes] = useState<Envelope[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [cards, setCards] = useState<VirtualCard[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [moneyPots, setMoneyPots] = useState<MoneyPot[]>([]);
  
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.WELCOME);
  const [routeParams, setRouteParams] = useState<any>({});
  
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const currentUser = await dbService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setCurrentRoute(AppRoute.DASHBOARD);
        await refreshData();
      } else {
        setCurrentRoute(AppRoute.WELCOME);
      }
      setIsLoading(false);
    };
    loadData();
  }, []);

  const refreshData = async () => {
    const [e, p, c, t, cats, pots] = await Promise.all([
      dbService.getEnvelopes(),
      dbService.getProjects(),
      dbService.getCards(),
      dbService.getTransactions(),
      dbService.getCategories(),
      dbService.getMoneyPots()
    ]);
    
    setCategories(cats || []); 
    setEnvelopes(e);
    setProjects(p);
    setCards(c);
    setTransactions(t);
    setMoneyPots(pots || []);
  };

  // Handle Theme Effect
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const navigate = (route: AppRoute, params: any = {}) => {
    setRouteParams(params);
    setCurrentRoute(route);
    window.scrollTo(0, 0);
  };

  const login = async (email: string, password?: string) => {
    const u = await dbService.login(email, password);
    setUser(u);
    await refreshData();
    navigate(AppRoute.DASHBOARD);
  };

  const register = async (userData: Partial<User>) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: userData.name || 'User',
      email: userData.email || '',
      currency: userData.currency || 'EUR',
      theme: 'light',
      biometricsEnabled: false,
      ...userData
    } as User;
    
    await dbService.register(newUser);
    setUser(newUser);
    await refreshData();
    navigate(AppRoute.ONBOARDING);
  };

  const updateUserProfile = async (updatedUser: User) => {
    const u = await dbService.updateUser(updatedUser);
    setUser(u);
  };

  const logout = async () => {
    await dbService.logout();
    setUser(null);
    navigate(AppRoute.WELCOME);
  };

  const addTransaction = async (t: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...t, id: Math.random().toString(36).substr(2, 9) };
    await dbService.addTransaction(newTx);
    await refreshData();
  };

  const addEnvelope = async (e: Omit<Envelope, 'id'>) => {
    const newEnv: Envelope = { ...e, id: Math.random().toString(36).substr(2, 9) };
    await dbService.saveEnvelope(newEnv);
    await refreshData();
  };

  const updateEnvelope = async (e: Envelope) => {
    await dbService.saveEnvelope(e);
    await refreshData();
  }

  const deleteEnvelope = async (id: string) => {
    await dbService.deleteEnvelope(id);
    await refreshData();
  }

  const addProject = async (p: Omit<Project, 'id'>) => {
    const newProj: Project = { ...p, id: Math.random().toString(36).substr(2, 9) };
    await dbService.saveProject(newProj);
    await refreshData();
  };

  const updateProject = async (p: Project) => {
    await dbService.saveProject(p);
    await refreshData();
  }

  const deleteProject = async (id: string) => {
    await dbService.deleteProject(id);
    await refreshData();
  }

  const addCard = async (c: Omit<VirtualCard, 'id'>) => {
    const newCard: VirtualCard = { ...c, id: Math.random().toString(36).substr(2, 9) };
    await dbService.saveCard(newCard);
    await refreshData();
  };

  const updateCard = async (c: VirtualCard) => {
    await dbService.saveCard(c);
    await refreshData();
  }

  const deleteCard = async (id: string) => {
    await dbService.deleteCard(id);
    await refreshData();
  }

  const addMoneyPot = async (p: Omit<MoneyPot, 'id'>) => {
      const newPot: MoneyPot = { ...p, id: Math.random().toString(36).substr(2, 9) };
      await dbService.saveMoneyPot(newPot);
      await refreshData();
  }

  const updateMoneyPot = async (p: MoneyPot) => {
      await dbService.saveMoneyPot(p);
      await refreshData();
  }

  const deleteMoneyPot = async (id: string) => {
      await dbService.deleteMoneyPot(id);
      await refreshData();
  }

  // Contributed by logged in user (internal money movement)
  const contributeToPot = async (potId: string, amount: number, sourceEnvId: string | null, sourceCardId: string | null) => {
      // 1. Record the outgoing money as a transaction
      const transactionDesc = `Contribution to pot`;
      await dbService.addTransaction({
          id: Math.random().toString(36).substr(2, 9),
          amount: amount,
          date: new Date().toISOString().split('T')[0],
          description: transactionDesc,
          merchant: 'Money Pot',
          status: 'completed',
          type: 'expense',
          envelopeId: sourceEnvId || undefined,
          cardId: sourceCardId || undefined
      });

      // 2. Add contribution record to the pot
      await dbService.addContribution(potId, {
          id: Math.random().toString(36).substr(2, 9),
          contributorName: user?.name || 'Me',
          amount: amount,
          date: new Date().toISOString().split('T')[0],
          avatar: user?.avatar,
          method: 'internal'
      });

      await refreshData();
  }

  // Manually added (Cash, external transfer)
  const addManualContribution = async (potId: string, amount: number, contributorName: string, method: 'cash' | 'transfer' | 'wero') => {
      await dbService.addContribution(potId, {
          id: Math.random().toString(36).substr(2, 9),
          contributorName,
          amount,
          date: new Date().toISOString().split('T')[0],
          method
      });
      await refreshData();
  }

  const resetData = async () => {
    await dbService.resetDB();
  }

  return (
    <BudgetContext.Provider value={{
      user, isLoading, setUser,
      categories, envelopes, projects, cards, transactions, moneyPots,
      currentRoute, navigate, routeParams,
      theme, toggleTheme,
      login, register, updateUserProfile, logout,
      addTransaction, 
      addEnvelope, updateEnvelope, deleteEnvelope,
      addProject, updateProject, deleteProject,
      addCard, updateCard, deleteCard,
      addMoneyPot, updateMoneyPot, deleteMoneyPot, contributeToPot, addManualContribution,
      resetData
    }}>
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) throw new Error("useBudget must be used within a BudgetProvider");
  return context;
};