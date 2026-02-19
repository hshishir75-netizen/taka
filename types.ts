
export type TransactionType = 'credit' | 'debit';

export type AccountCategory = string;

export interface Account {
  id: string;
  name: string;
  initialBalance: number;
  category: AccountCategory;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  date: number;
  accountId: string;
  dailyId?: string; // Links to a DailyTransaction
}

export interface DailyTransaction {
  id: string;
  amount: number;
  type: TransactionType;
  description: string;
  date: number;
  accountId: string; // Linked account
}

export interface FutureIncome {
  id: string;
  source: string;
  amount: number;
  expectedDate: number;
  isReceived: boolean;
  note?: string;
}

export interface Receivable {
  id: string;
  person: string;
  amount: number;
  description: string;
  date: number;
  isSettled: boolean;
}

export interface BudgetSummary {
  totalCredit: number;
  totalDebit: number;
  balance: number;
}

export interface ChartData {
  name: string;
  value: number;
}

export enum AppSection {
  Dashboard = 'Balance Sheet',
  Transactions = 'Daily Expense',
  CashBalance = 'Cash Balance',
  Receivable = 'Cash Receivable',
  FutureIncome = 'Future Income',
  History = 'History',
  Insights = 'Insights',
  Settings = 'Settings'
}
