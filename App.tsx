
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TransactionSection from './components/TransactionSection';
import FutureIncome from './components/FutureIncome';
import CashBalance from './components/CashBalance';
import TransactionHistory from './components/TransactionHistory';
import CashReceivable from './components/CashReceivable';
import { Transaction, AppSection, Account, AccountCategory, Receivable, DailyTransaction, TransactionType, FutureIncome as FutureIncomeType } from './types';

const DEFAULT_CATEGORIES: AccountCategory[] = ['Bank Account', 'Mobile Wallet', 'Liquid Cash'];

const DEFAULT_ACCOUNTS: Account[] = [
  { id: 'acc_ibbl', name: 'IBBL', initialBalance: 0, category: 'Bank Account' },
  { id: 'acc_agrani', name: 'Agrani Bank', initialBalance: 0, category: 'Bank Account' },
  { id: 'acc_bkash', name: 'Bkash', initialBalance: 0, category: 'Mobile Wallet' },
  { id: 'acc_nagad', name: 'Nagad', initialBalance: 0, category: 'Mobile Wallet' },
  { id: 'acc_rocket', name: 'Rocket', initialBalance: 0, category: 'Mobile Wallet' },
  { id: 'acc_cash', name: 'Cash Money', initialBalance: 0, category: 'Liquid Cash' },
  { id: 'acc_reserved', name: 'Reserved Money', initialBalance: 0, category: 'Liquid Cash' },
];

const INITIAL_TRANSACTIONS: Transaction[] = [];

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.Dashboard);
  
  const [categories, setCategories] = useState<AccountCategory[]>(() => {
    const saved = localStorage.getItem('zenmoney_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('zenmoney_accounts');
    return saved ? JSON.parse(saved) : DEFAULT_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('zenmoney_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [dailyTransactions, setDailyTransactions] = useState<DailyTransaction[]>(() => {
    const saved = localStorage.getItem('zenmoney_daily_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [receivables, setReceivables] = useState<Receivable[]>(() => {
    const saved = localStorage.getItem('zenmoney_receivables');
    return saved ? JSON.parse(saved) : [];
  });

  const [futureIncomes, setFutureIncomes] = useState<FutureIncomeType[]>(() => {
    const saved = localStorage.getItem('zenmoney_future_incomes');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('zenmoney_categories', JSON.stringify(categories));
    localStorage.setItem('zenmoney_accounts', JSON.stringify(accounts));
    localStorage.setItem('zenmoney_transactions', JSON.stringify(transactions));
    localStorage.setItem('zenmoney_daily_transactions', JSON.stringify(dailyTransactions));
    localStorage.setItem('zenmoney_receivables', JSON.stringify(receivables));
    localStorage.setItem('zenmoney_future_incomes', JSON.stringify(futureIncomes));
  }, [categories, accounts, transactions, dailyTransactions, receivables, futureIncomes]);

  const addDailyTransaction = (description: string, amount: number, type: TransactionType, accountId: string) => {
    const dailyId = Math.random().toString(36).substr(2, 9);
    const newDaily: DailyTransaction = { id: dailyId, description, amount, type, accountId, date: Date.now() };
    setDailyTransactions(prev => [newDaily, ...prev]);
    const newTransaction: Transaction = { id: Math.random().toString(36).substr(2, 9), dailyId: dailyId, accountId, amount, type, category: 'Daily Log', description, date: Date.now() };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const deleteDailyTransaction = (id: string) => {
    if (confirm('Delete this record? This will also update your account balance.')) {
      setDailyTransactions(prev => prev.filter(t => t.id !== id));
      setTransactions(prev => prev.filter(t => t.dailyId !== id));
    }
  };

  const addCategory = (name: string) => {
    if (categories.includes(name)) return;
    setCategories(prev => [...prev, name]);
  };

  const renameCategory = (oldName: string, newName: string) => {
    if (oldName === newName || !newName.trim()) return;
    if (categories.includes(newName)) { alert('A category with this name already exists.'); return; }
    setCategories(prev => prev.map(c => c === oldName ? newName : c));
    setAccounts(prev => prev.map(a => a.category === oldName ? { ...a, category: newName } : a));
  };

  const addTransaction = (t: Omit<Transaction, 'id' | 'date'>) => {
    const newTransaction: Transaction = { ...t, id: Math.random().toString(36).substr(2, 9), date: Date.now() };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addAccount = (name: string, initialBalance: number, category: AccountCategory) => {
    const newAccount: Account = { id: 'acc_' + Math.random().toString(36).substr(2, 9), name, initialBalance, category };
    setAccounts(prev => [...prev, newAccount]);
  };

  const renameAccount = (id: string, newName: string) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, name: newName } : a));
  };

  const deleteAccount = (id: string) => {
    if (confirm('Deleting this account will leave its transactions unlinked. Continue?')) {
      setAccounts(prev => prev.filter(a => a.id !== id));
    }
  };

  const handleQuickTransaction = (accountId: string, amount: number, type: 'credit' | 'debit', description?: string) => {
    const account = accounts.find(a => a.id === accountId);
    if (!account) return;
    addTransaction({ accountId, amount, type, category: 'Adjustment', description: description || `Quick ${type} adjustment` });
  };

  const addReceivable = (person: string, amount: number, description: string, date: number) => {
    const newR: Receivable = { id: Math.random().toString(36).substr(2, 9), person, amount, description, date, isSettled: false };
    setReceivables(prev => [newR, ...prev]);
  };

  const settleReceivable = (id: string, accountId: string) => {
    const receivable = receivables.find(r => r.id === id);
    if (!receivable) return;
    
    const dailyId = Math.random().toString(36).substr(2, 9);
    const description = `Settled: ${receivable.person} (${receivable.description})`;
    
    const newDaily: DailyTransaction = { id: dailyId, description, amount: receivable.amount, type: 'credit', accountId, date: Date.now() };
    setDailyTransactions(prev => [newDaily, ...prev]);
    
    const newTransaction: Transaction = { id: Math.random().toString(36).substr(2, 9), dailyId: dailyId, accountId, amount: receivable.amount, type: 'credit', category: 'Receivable', description, date: Date.now() };
    setTransactions(prev => [newTransaction, ...prev]);
    
    setReceivables(prev => prev.map(r => r.id === id ? { ...r, isSettled: true } : r));
  };

  const deleteReceivable = (id: string) => {
    if (confirm('Delete this record?')) { setReceivables(prev => prev.filter(r => r.id !== id)); }
  };

  const addFutureIncome = (source: string, amount: number, expectedDate: number, note: string) => {
    const newI: FutureIncomeType = { id: Math.random().toString(36).substr(2, 9), source, amount, expectedDate, note, isReceived: false };
    setFutureIncomes(prev => [newI, ...prev]);
  };

  const receiveFutureIncome = (id: string, accountId: string) => {
    const income = futureIncomes.find(i => i.id === id);
    if (!income) return;

    const dailyId = Math.random().toString(36).substr(2, 9);
    const description = `Received Income: ${income.source}`;

    const newDaily: DailyTransaction = { id: dailyId, description, amount: income.amount, type: 'credit', accountId, date: Date.now() };
    setDailyTransactions(prev => [newDaily, ...prev]);

    const newTransaction: Transaction = { id: Math.random().toString(36).substr(2, 9), dailyId: dailyId, accountId, amount: income.amount, type: 'credit', category: 'Future Income', description, date: Date.now() };
    setTransactions(prev => [newTransaction, ...prev]);

    setFutureIncomes(prev => prev.map(i => i.id === id ? { ...i, isReceived: true } : i));
  };

  const deleteFutureIncome = (id: string) => {
    if (confirm('Delete this entry?')) { setFutureIncomes(prev => prev.filter(i => i.id !== id)); }
  };

  const renderContent = () => {
    switch (activeSection) {
      case AppSection.Dashboard: return <Dashboard transactions={transactions} accounts={accounts} receivables={receivables} futureIncomes={futureIncomes} dailyTransactions={dailyTransactions} />;
      case AppSection.Transactions: return <TransactionSection dailyTransactions={dailyTransactions} accounts={accounts} onAddDailyTransaction={addDailyTransaction} onDeleteDailyTransaction={deleteDailyTransaction} />;
      case AppSection.CashBalance: return <CashBalance categories={categories} onAddCategory={addCategory} onRenameCategory={renameCategory} accounts={accounts} transactions={transactions} onAddAccount={addAccount} onRenameAccount={renameAccount} onDeleteAccount={deleteAccount} onQuickTransaction={handleQuickTransaction} />;
      case AppSection.Receivable: return <CashReceivable receivables={receivables} accounts={accounts} onAddReceivable={addReceivable} onDeleteReceivable={deleteReceivable} onSettleReceivable={settleReceivable} />;
      case AppSection.FutureIncome: return <FutureIncome futureIncomes={futureIncomes} accounts={accounts} onAddFutureIncome={addFutureIncome} onDeleteFutureIncome={deleteFutureIncome} onReceiveFutureIncome={receiveFutureIncome} />;
      case AppSection.History: return <TransactionHistory transactions={transactions} accounts={accounts} dailyTransactions={dailyTransactions} />;
      case AppSection.Insights: return <div className="bg-white p-12 rounded-[2rem] text-center border border-slate-100"><h2 className="text-2xl font-bold text-slate-800 mb-4">Detailed Insights</h2><p className="text-slate-500 max-w-md mx-auto">Visualizing trends and wealth growth across all your accounts.</p></div>;
      case AppSection.Settings: return <div className="bg-white p-8 rounded-[2rem] border border-slate-100"><h2 className="text-xl font-bold text-slate-800 mb-6">Settings</h2><div className="space-y-4"><button onClick={() => { if(confirm('Wipe everything?')) { setTransactions([]); setDailyTransactions([]); setAccounts(DEFAULT_ACCOUNTS); setCategories(DEFAULT_CATEGORIES); setReceivables([]); setFutureIncomes([]); }}} className="w-full text-left p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl font-bold hover:bg-rose-100 transition-colors">Reset All App Data</button></div></div>;
      default: return <Dashboard transactions={transactions} accounts={accounts} receivables={receivables} futureIncomes={futureIncomes} dailyTransactions={dailyTransactions} />;
    }
  };

  return (
    <Layout activeSection={activeSection} setActiveSection={setActiveSection}>
      {renderContent()}
    </Layout>
  );
};

export default App;
