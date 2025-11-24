export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // stored plainly for demo purposes only
  avatar?: string;
  currency: string;
  theme: 'light' | 'dark' | 'system';
  biometricsEnabled: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  date: string;
  description: string;
  merchant: string;
  categoryId?: string;
  envelopeId?: string;
  cardId?: string;
  projectId?: string;
  status: 'completed' | 'pending';
  type: 'expense' | 'income';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  budget: number;
  spent: number;
}

export interface Envelope {
  id: string;
  name: string;
  categoryId: string;
  budget: number;
  spent: number;
  type: 'permanent' | 'one-off';
  dueDate?: string;
  alertThreshold: number; // Percentage
  savingsGoal?: {
    target: number;
    current: number;
    deadline?: string;
  };
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  budget: number;
  spent: number;
  status: 'ongoing' | 'completed' | 'archived';
  deadline?: string;
  members: ProjectMember[];
  milestones: Milestone[];
  subEnvelopes: SubEnvelope[];
}

export interface ProjectMember {
  id: string;
  name: string;
  role: 'owner' | 'editor' | 'viewer';
  avatar: string;
}

export interface Milestone {
  id: string;
  title: string;
  date: string;
  completed: boolean;
}

export interface SubEnvelope {
  id: string;
  name: string;
  budget: number;
  spent: number;
}

export interface VirtualCard {
  id: string;
  name: string;
  last4: string;
  balance: number;
  envelopeId?: string; // Linked envelope
  projectId?: string; // OR Linked project
  status: 'active' | 'frozen' | 'closed';
  design: 'gradient-1' | 'gradient-2' | 'gradient-3' | 'dark';
  expiryDate: string;
  cvv: string;
}

export interface MoneyPot {
  id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  ownerId: string;
  participants: number; // Count of participants
  contributions: Contribution[];
  // New Linking Fields
  linkedEnvelopeId?: string;
  linkedCardId?: string;
  iban?: string; // For transfers
  weroPhone?: string; // For Paylib/Wero
}

export interface Contribution {
  id: string;
  contributorName: string;
  amount: number;
  date: string;
  avatar?: string;
  message?: string;
  method?: 'internal' | 'cash' | 'transfer' | 'wero';
}

export enum AppRoute {
  WELCOME = 'welcome',
  LOGIN = 'login',
  REGISTER = 'register',
  VERIFY = 'verify',
  ONBOARDING = 'onboarding',
  FORGOT_PASSWORD = 'forgot_password',
  DASHBOARD = 'dashboard',
  ENVELOPES = 'envelopes',
  ENVELOPE_DETAIL = 'envelope_detail',
  PROJECTS = 'projects',
  PROJECT_DETAIL = 'project_detail',
  CARDS = 'cards',
  NEW_CARD = 'new_card',
  SETTINGS = 'settings',
  TRANSACTIONS = 'transactions',
  MONEY_POTS = 'money_pots',
  MONEY_POT_DETAIL = 'money_pot_detail',
  MONEY_POT_CONTRIBUTE = 'money_pot_contribute',
}