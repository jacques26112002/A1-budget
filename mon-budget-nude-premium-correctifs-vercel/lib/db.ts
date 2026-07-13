import Dexie, { type EntityTable } from 'dexie';
import type { Account, Category, Goal, Setting, Transaction } from './types';

class BudgetDatabase extends Dexie {
  categories!: EntityTable<Category, 'id'>;
  transactions!: EntityTable<Transaction, 'id'>;
  goals!: EntityTable<Goal, 'id'>;
  accounts!: EntityTable<Account, 'id'>;
  settings!: EntityTable<Setting, 'key'>;
  constructor() {
    super('monBudgetDB');
    this.version(1).stores({ categories: '++id,name,type', transactions: '++id,date,type,categoryId', goals: '++id,status', settings: 'key' });
    this.version(2).stores({ categories: '++id,name,type', transactions: '++id,date,type,categoryId,accountId', goals: '++id,status', accounts: '++id,name,type', settings: 'key' });
  }
}
export const db = new BudgetDatabase();

export async function seedDatabase() {
  if (!(await db.categories.count())) {
    const cats: Category[] = [
      { name: 'Salaire', type: 'income', icon: 'Briefcase', color: '#3A2D28' },
      { name: 'Autres revenus', type: 'income', icon: 'PlusCircle', color: '#A48374' },
      { name: 'Loyer', type: 'expense', icon: 'House', color: '#8A7065', budget: 900 },
      { name: 'Épicerie', type: 'expense', icon: 'ShoppingBasket', color: '#CBAD8D', budget: 500 },
      { name: 'Transport', type: 'expense', icon: 'Car', color: '#D1C7BD', budget: 200 },
      { name: 'Restaurants', type: 'expense', icon: 'Utensils', color: '#A48374', budget: 200 },
      { name: 'Loisirs', type: 'expense', icon: 'Gamepad2', color: '#6A5148', budget: 150 },
      { name: 'Abonnements', type: 'expense', icon: 'Repeat2', color: '#B99A83', budget: 100 },
      { name: 'Autres', type: 'expense', icon: 'Ellipsis', color: '#8A7065', budget: 300 }
    ];
    await db.categories.bulkAdd(cats);
  }
  if (!(await db.accounts.count())) {
    await db.accounts.bulkAdd([
      { name: 'Compte courant', type: 'checking', openingBalance: 0, color: '#3A2D28', institution: 'Banque principale' },
      { name: 'Épargne', type: 'savings', openingBalance: 0, color: '#A48374' },
      { name: 'Placements', type: 'investment', openingBalance: 0, color: '#CBAD8D' }
    ]);
  }
  await db.settings.bulkPut([
    { key: 'currency', value: (await db.settings.get('currency'))?.value || 'CAD' },
    { key: 'monthlyGoal', value: (await db.settings.get('monthlyGoal'))?.value || 1000 },
    { key: 'theme', value: (await db.settings.get('theme'))?.value || 'light' },
    { key: 'displayName', value: (await db.settings.get('displayName'))?.value || 'Jacques' }
  ]);
}
