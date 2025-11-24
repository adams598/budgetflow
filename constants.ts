import { Category, Envelope, Project, Transaction, VirtualCard, MoneyPot } from './types';

export const MOCK_CATEGORIES: Category[] = [
  { id: 'c1', name: 'Living Expenses', icon: 'home', color: 'bg-blue-500', budget: 0, spent: 0 },
  { id: 'c2', name: 'Food & Dining', icon: 'restaurant', color: 'bg-yellow-500', budget: 0, spent: 0 },
  { id: 'c3', name: 'Transportation', icon: 'directions_car', color: 'bg-green-500', budget: 0, spent: 0 },
  { id: 'c4', name: 'Entertainment', icon: 'theaters', color: 'bg-purple-500', budget: 0, spent: 0 },
];

export const MOCK_ENVELOPES: Envelope[] = [];

export const MOCK_PROJECTS: Project[] = [];

export const MOCK_CARDS: VirtualCard[] = [];

export const MOCK_TRANSACTIONS: Transaction[] = [];

export const MOCK_MONEY_POTS: MoneyPot[] = [];