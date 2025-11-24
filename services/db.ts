import { User, Category, Envelope, Project, VirtualCard, Transaction, MoneyPot, Contribution } from '../types';
import { MOCK_CATEGORIES, MOCK_ENVELOPES, MOCK_PROJECTS, MOCK_CARDS, MOCK_TRANSACTIONS, MOCK_MONEY_POTS } from '../constants';

const DB_KEY = 'budgetflow_db_v1';

interface DatabaseSchema {
  users: User[];
  currentUser: User | null;
  categories: Category[];
  envelopes: Envelope[];
  projects: Project[];
  cards: VirtualCard[];
  transactions: Transaction[];
  moneyPots: MoneyPot[];
}

const INITIAL_DB: DatabaseSchema = {
  users: [],
  currentUser: null,
  categories: MOCK_CATEGORIES,
  envelopes: MOCK_ENVELOPES,
  projects: MOCK_PROJECTS,
  cards: MOCK_CARDS,
  transactions: MOCK_TRANSACTIONS,
  moneyPots: MOCK_MONEY_POTS,
};

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class LocalDatabase {
  private getDB(): DatabaseSchema {
    const stored = localStorage.getItem(DB_KEY);
    if (!stored) {
      localStorage.setItem(DB_KEY, JSON.stringify(INITIAL_DB));
      return INITIAL_DB;
    }
    const db = JSON.parse(stored);
    // Migration for existing DBs that don't have moneyPots yet
    if (!db.moneyPots) {
        db.moneyPots = [];
        this.saveDB(db);
    }
    return db;
  }

  private saveDB(data: DatabaseSchema) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }

  async getCurrentUser(): Promise<User | null> {
    const db = this.getDB();
    return db.currentUser;
  }

  async login(email: string, password?: string): Promise<User> {
    await delay(500);
    const db = this.getDB();
    const user = db.users.find(u => u.email === email); // In real app, check password hash
    
    if (user) {
      db.currentUser = user;
      this.saveDB(db);
      return user;
    }
    throw new Error("Invalid credentials");
  }

  async register(user: User): Promise<User> {
    await delay(500);
    const db = this.getDB();
    if (db.users.find(u => u.email === user.email)) {
      throw new Error("User already exists");
    }
    db.users.push(user);
    db.currentUser = user;
    this.saveDB(db);
    return user;
  }

  async updateUser(user: User): Promise<User> {
    const db = this.getDB();
    const index = db.users.findIndex(u => u.id === user.id);
    if (index !== -1) {
      db.users[index] = user;
      // Also update current user if it matches
      if (db.currentUser?.id === user.id) {
        db.currentUser = user;
      }
      this.saveDB(db);
      return user;
    }
    throw new Error("User not found");
  }

  async logout(): Promise<void> {
    const db = this.getDB();
    db.currentUser = null;
    this.saveDB(db);
  }

  async getCategories(): Promise<Category[]> {
    return this.getDB().categories;
  }

  async getEnvelopes(): Promise<Envelope[]> {
    return this.getDB().envelopes;
  }

  async saveEnvelope(envelope: Envelope): Promise<Envelope> {
    const db = this.getDB();
    const idx = db.envelopes.findIndex(e => e.id === envelope.id);
    if (idx >= 0) {
      db.envelopes[idx] = envelope;
    } else {
      db.envelopes.push(envelope);
    }
    this.saveDB(db);
    return envelope;
  }

  async deleteEnvelope(id: string): Promise<void> {
    const db = this.getDB();
    db.envelopes = db.envelopes.filter(e => e.id !== id);
    this.saveDB(db);
  }

  async getProjects(): Promise<Project[]> {
    return this.getDB().projects;
  }

  async saveProject(project: Project): Promise<Project> {
    const db = this.getDB();
    const idx = db.projects.findIndex(p => p.id === project.id);
    if (idx >= 0) {
      db.projects[idx] = project;
    } else {
      db.projects.push(project);
    }
    this.saveDB(db);
    return project;
  }

  async deleteProject(id: string): Promise<void> {
    const db = this.getDB();
    db.projects = db.projects.filter(p => p.id !== id);
    this.saveDB(db);
  }

  async getCards(): Promise<VirtualCard[]> {
    return this.getDB().cards;
  }

  async saveCard(card: VirtualCard): Promise<VirtualCard> {
    const db = this.getDB();
    const idx = db.cards.findIndex(c => c.id === card.id);
    if (idx >= 0) {
      db.cards[idx] = card;
    } else {
      db.cards.push(card);
    }
    this.saveDB(db);
    return card;
  }

  async deleteCard(id: string): Promise<void> {
    const db = this.getDB();
    db.cards = db.cards.filter(c => c.id !== id);
    this.saveDB(db);
  }

  async getTransactions(): Promise<Transaction[]> {
    return this.getDB().transactions;
  }

  async addTransaction(transaction: Transaction): Promise<Transaction> {
    const db = this.getDB();

    // 1. If transaction comes from a Card, inherit links from the Card
    if (transaction.cardId) {
      const card = db.cards.find(c => c.id === transaction.cardId);
      if (card) {
        // Inherit links if not explicitly set on transaction
        if (!transaction.envelopeId && card.envelopeId) {
            transaction.envelopeId = card.envelopeId;
        }
        if (!transaction.projectId && card.projectId) {
            transaction.projectId = card.projectId;
        }
        
        // Update Card Balance
        card.balance -= transaction.amount;
      }
    }

    db.transactions.unshift(transaction); // Add to top
    
    // 2. Update Linked Envelope Spent
    if (transaction.envelopeId) {
      const env = db.envelopes.find(e => e.id === transaction.envelopeId);
      if (env) {
        env.spent += transaction.amount;
      }
    }

    // 3. Update Linked Project Spent
    if (transaction.projectId) {
      const proj = db.projects.find(p => p.id === transaction.projectId);
      if (proj) {
        proj.spent += transaction.amount;
      }
    }

    this.saveDB(db);
    return transaction;
  }

  // --- Money Pots ---

  async getMoneyPots(): Promise<MoneyPot[]> {
      return this.getDB().moneyPots || [];
  }

  async saveMoneyPot(pot: MoneyPot): Promise<MoneyPot> {
      const db = this.getDB();
      const idx = db.moneyPots.findIndex(p => p.id === pot.id);
      if (idx >= 0) {
          db.moneyPots[idx] = pot;
      } else {
          db.moneyPots.push(pot);
      }
      this.saveDB(db);
      return pot;
  }

  async deleteMoneyPot(id: string): Promise<void> {
      const db = this.getDB();
      db.moneyPots = db.moneyPots.filter(p => p.id !== id);
      this.saveDB(db);
  }

  async addContribution(potId: string, contribution: Contribution): Promise<void> {
      const db = this.getDB();
      const pot = db.moneyPots.find(p => p.id === potId);
      if (pot) {
          pot.contributions.unshift(contribution);
          pot.currentAmount += contribution.amount;
          
          // Logic: If unique contributors count increases, update participants
          const uniqueContributors = new Set(pot.contributions.map(c => c.contributorName)).size;
          pot.participants = Math.max(pot.participants, uniqueContributors);

          this.saveDB(db);
      }
  }

  async resetDB() {
    localStorage.removeItem(DB_KEY);
    window.location.reload();
  }
}

export const dbService = new LocalDatabase();