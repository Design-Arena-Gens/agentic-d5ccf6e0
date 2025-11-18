import { create } from 'zustand';

export type AccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense' | 'Tax' | 'Inventory' | 'Purchase';
export type Account = { id: string; name: string; type: AccountType };
export type LineItem = { id: string; accountId: string; description?: string; debit: number; credit: number };
export type JournalEntry = { id: string; date: string; memo?: string; lines: LineItem[] };

export type AppState = {
  accounts: Account[];
  entries: JournalEntry[];
  addEntry: (entry: JournalEntry) => void;
  load: () => void;
  save: () => void;
};

const defaultAccounts: Account[] = [
  { id: 'cash', name: 'Cash', type: 'Asset' },
  { id: 'bank', name: 'Bank', type: 'Asset' },
  { id: 'ar', name: 'Accounts Receivable', type: 'Asset' },
  { id: 'ap', name: 'Accounts Payable', type: 'Liability' },
  { id: 'equity', name: 'Owner\'s Equity', type: 'Equity' },
  { id: 'revenue', name: 'Sales Revenue', type: 'Revenue' },
  { id: 'tax', name: 'Tax Payable', type: 'Tax' },
  { id: 'inventory', name: 'Inventory', type: 'Inventory' },
  { id: 'cogs', name: 'Cost of Goods Sold', type: 'Expense' },
  { id: 'expense', name: 'Operating Expense', type: 'Expense' },
  { id: 'purchase', name: 'Purchases', type: 'Purchase' }
];

export const useAppStore = create<AppState>((set, get) => ({
  accounts: defaultAccounts,
  entries: [],
  addEntry: (entry) => {
    const updated = [...get().entries, entry];
    set({ entries: updated });
    localStorage.setItem('entries', JSON.stringify(updated));
  },
  load: () => {
    const raw = localStorage.getItem('entries');
    if (raw) set({ entries: JSON.parse(raw) as JournalEntry[] });
  },
  save: () => {
    localStorage.setItem('entries', JSON.stringify(get().entries));
  }
}));

export function computeMetrics(entries: JournalEntry[]) {
  const sum = (predicate: (l: LineItem, e: JournalEntry) => boolean, map: (l: LineItem) => number) => {
    let total = 0;
    for (const e of entries) {
      for (const l of e.lines) {
        if (predicate(l, e)) total += map(l);
      }
    }
    return total;
  };

  const revenue = sum((l) => l.credit > 0 && l.accountId === 'revenue', (l) => l.credit);
  const expenses = sum((l) => l.debit > 0 && (l.accountId === 'expense' || l.accountId === 'cogs'), (l) => l.debit);
  const taxDue = sum((l) => l.credit > 0 && l.accountId === 'tax', (l) => l.credit) - sum((l) => l.debit > 0 && l.accountId === 'tax', (l) => l.debit);
  const purchases = sum((l) => l.debit > 0 && l.accountId === 'purchase', (l) => l.debit);
  const inventoryCost = sum((l) => l.debit > 0 && l.accountId === 'inventory', (l) => l.debit) - sum((l) => l.credit > 0 && l.accountId === 'inventory', (l) => l.credit);
  const totalSales = sum((l) => l.credit > 0 && l.accountId === 'revenue', (l) => l.credit);

  const capital = sum((l) => l.credit > 0 && l.accountId === 'equity', (l) => l.credit) - sum((l) => l.debit > 0 && l.accountId === 'equity', (l) => l.debit);

  return { totalSales, revenue, taxDue, expenses, purchases, inventoryCost, capital };
}
