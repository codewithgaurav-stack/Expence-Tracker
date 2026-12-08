import React, { createContext, useState, useContext, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNotifications } from './NotificationContext';
import { useAuth } from './AuthContext';

const TransactionContext = createContext(null);

const INITIAL_TRANSACTIONS = [
  {
    id: 1,
    title: 'Swiggy Food Order',
    category: 'Food & Dining',
    icon: '🍔',
    type: 'expense',
    amount: 350.0,
    source: 'HDFC Bank',
    date: '19 Oct 2026',
    time: '02:45 PM'
  },
  {
    id: 2,
    title: 'Monthly Salary Disbursal',
    category: 'Salary',
    icon: '💰',
    type: 'income',
    amount: 50000.0,
    source: 'SBI Account',
    date: '18 Oct 2026',
    time: '10:00 AM'
  }
];

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Food & Dining', type: 'expense', icon: '🍔' },
  { id: 2, name: 'Salary', type: 'income', icon: '💰' },
  { id: 3, name: 'Rent & Utilities', type: 'expense', icon: '🏠' },
  { id: 4, name: 'Shopping & Lifestyle', type: 'expense', icon: '🛍️' },
  { id: 5, name: 'Freelance & Projects', type: 'income', icon: '💻' },
  { id: 6, name: 'Travel & Transport', type: 'expense', icon: '🚗' },
  { id: 7, name: 'Entertainment', type: 'expense', icon: '🎬' }
];

const INITIAL_BUDGETS = [
  { id: 1, category: 'Food & Dining', icon: '🍔', allocated: 10000, spent: 350, color: '#3b82f6' },
  { id: 2, category: 'Rent & Utilities', icon: '🏠', allocated: 5000, spent: 0, color: '#ef4444' },
  { id: 3, category: 'Shopping & Lifestyle', icon: '🛍️', allocated: 5000, spent: 0, color: '#22c55e' }
];

const INITIAL_ACCOUNTS = [
  { id: 1, name: 'HDFC Salary Account', type: 'Bank Account', accountNo: '•••• 4589', balance: 32450.0 },
  { id: 2, name: 'SBI Savings Account', type: 'Bank Account', accountNo: '•••• 1204', balance: 12800.0 },
  { id: 3, name: 'ICICI Platinum Credit Card', type: 'Credit Card', accountNo: '•••• 8832', balance: -4500.0 },
  { id: 4, name: 'Paytm & Google Pay Wallet', type: 'Digital Wallet', accountNo: 'UPI / Linked', balance: 4500.0 },
  { id: 5, name: 'Physical Cash', type: 'Cash in Hand', accountNo: 'Wallet Cash', balance: 2800.0 }
];

function safeGetItem(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeParseJSON(rawValue, fallback) {
  if (!rawValue) return fallback;
  try {
    const parsed = JSON.parse(rawValue);
    return Array.isArray(fallback)
      ? (Array.isArray(parsed) ? parsed : fallback)
      : (parsed ?? fallback);
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to write ${key} to localStorage:`, err);
  }
}

export const TransactionProvider = ({ children }) => {
  const { addNotification } = useNotifications();
  const { currentUser } = useAuth();

  const userEmail =
    typeof currentUser === 'object' && currentUser !== null
      ? currentUser.email
      : currentUser;
  const userKey = userEmail || 'default';

  const keys = useMemo(
    () => ({
      transactions: `tracker_transactions_${userKey}`,
      categories: `tracker_categories_${userKey}`,
      budgets: `tracker_budgets_${userKey}`,
      accounts: `tracker_accounts_${userKey}`
    }),
    [userKey]
  );

  const idCounterRef = useRef(0);
  const generateId = useCallback(() => {
    idCounterRef.current += 1;
    return `${Date.now()}_${idCounterRef.current}`;
  }, []);

  const [transactions, setTransactions] = useState(() => {
    const saved =
      safeGetItem(`tracker_transactions_${userKey}`) ||
      safeGetItem('tracker_transactions');
    return safeParseJSON(saved, INITIAL_TRANSACTIONS);
  });

  const [categories, setCategories] = useState(() => {
    const saved =
      safeGetItem(`tracker_categories_${userKey}`) ||
      safeGetItem('tracker_categories');
    return safeParseJSON(saved, INITIAL_CATEGORIES);
  });

  const [budgets, setBudgets] = useState(() => {
    const saved =
      safeGetItem(`tracker_budgets_${userKey}`) ||
      safeGetItem('tracker_budgets');
    return safeParseJSON(saved, INITIAL_BUDGETS);
  });

  const [accounts, setAccounts] = useState(() => {
    const saved =
      safeGetItem(`tracker_accounts_${userKey}`) ||
      safeGetItem('tracker_accounts');
    return safeParseJSON(saved, INITIAL_ACCOUNTS);
  });

  // Reload user-scoped state when active user changes
  useEffect(() => {
    setTransactions(safeParseJSON(safeGetItem(keys.transactions), INITIAL_TRANSACTIONS));
    setCategories(safeParseJSON(safeGetItem(keys.categories), INITIAL_CATEGORIES));
    setBudgets(safeParseJSON(safeGetItem(keys.budgets), INITIAL_BUDGETS));
    setAccounts(safeParseJSON(safeGetItem(keys.accounts), INITIAL_ACCOUNTS));
  }, [keys]);

  // Persist changes safely
  useEffect(() => {
    safeWriteJSON(keys.transactions, transactions);
  }, [keys.transactions, transactions]);

  useEffect(() => {
    safeWriteJSON(keys.categories, categories);
  }, [keys.categories, categories]);

  useEffect(() => {
    safeWriteJSON(keys.budgets, budgets);
  }, [keys.budgets, budgets]);

  useEffect(() => {
    safeWriteJSON(keys.accounts, accounts);
  }, [keys.accounts, accounts]);

  // Actions
  const addTransaction = useCallback(
    (newTxn) => {
      const numericAmount = Number(newTxn?.amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) return;

      const txnType = newTxn?.type === 'income' ? 'income' : 'expense';
      const now = new Date();

      const txnWithId = {
        ...newTxn,
        id: generateId(),
        type: txnType,
        amount: numericAmount,
        icon: newTxn?.icon || (txnType === 'income' ? '💰' : '🛒'),
        date:
          newTxn?.date ||
          now.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          }),
        time:
          newTxn?.time ||
          now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setTransactions((prev) => [txnWithId, ...prev]);

      if (txnType === 'expense' && txnWithId.category) {
        setBudgets((prev) =>
          prev.map((b) =>
            b.category === txnWithId.category
              ? { ...b, spent: (Number(b.spent) || 0) + numericAmount }
              : b
          )
        );
      }

      addNotification?.(
        txnType === 'income' ? 'Income Credited' : 'Expense Added',
        `₹${numericAmount.toLocaleString('en-IN')} for ${txnWithId.title || 'Transaction'}`
      );
    },
    [addNotification, generateId]
  );

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target && target.type === 'expense' && target.category) {
        const amt = Number(target.amount) || 0;
        queueMicrotask(() => {
          setBudgets((bPrev) =>
            bPrev.map((b) =>
              b.category === target.category
                ? { ...b, spent: Math.max(0, (Number(b.spent) || 0) - amt) }
                : b
            )
          );
        });
      }
      return prev.filter((t) => t.id !== id);
    });
  }, []);

  const addCategory = useCallback(
    (newCat) => {
      const cleanName = (newCat?.name || '').trim();
      if (!cleanName) return;

      setCategories((prev) => {
        const exists = prev.some(
          (c) =>
            c.name.toLowerCase() === cleanName.toLowerCase() &&
            c.type === (newCat.type || 'expense')
        );
        if (exists) return prev;
        return [...prev, { id: generateId(), ...newCat, name: cleanName }];
      });
    },
    [generateId]
  );

  const deleteCategory = useCallback((id) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateBudgets = useCallback((newBudgets) => {
    setBudgets((prev) =>
      typeof newBudgets === 'function' ? newBudgets(prev) : newBudgets
    );
  }, []);

  // Account Actions
  const addAccount = useCallback(
    (acc) => {
      const cleanName = (acc?.name || '').trim();
      if (!cleanName) return;

      setAccounts((prev) => [
        ...prev,
        {
          id: generateId(),
          ...acc,
          name: cleanName,
          balance: Number(acc?.balance) || 0
        }
      ]);
    },
    [generateId]
  );

  const updateAccount = useCallback((updatedAcc) => {
    if (!updatedAcc || updatedAcc.id === undefined) return;
    setAccounts((prev) =>
      prev.map((a) =>
        a.id === updatedAcc.id
          ? { ...a, ...updatedAcc, balance: Number(updatedAcc.balance) || 0 }
          : a
      )
    );
  }, []);

  const deleteAccount = useCallback((id) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const transferFunds = useCallback((fromId, toId, amount) => {
    const transferAmount = Number(amount);
    if (!Number.isFinite(transferAmount) || transferAmount <= 0) return false;
    if (String(fromId) === String(toId)) return false;

    let completed = false;
    setAccounts((prev) => {
      const sourceAcc = prev.find((acc) => String(acc.id) === String(fromId));
      const destAcc = prev.find((acc) => String(acc.id) === String(toId));
      if (!sourceAcc || !destAcc) return prev;

      completed = true;
      return prev.map((acc) => {
        if (String(acc.id) === String(fromId)) {
          return { ...acc, balance: (Number(acc.balance) || 0) - transferAmount };
        }
        if (String(acc.id) === String(toId)) {
          return { ...acc, balance: (Number(acc.balance) || 0) + transferAmount };
        }
        return acc;
      });
    });

    return completed;
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      addTransaction,
      deleteTransaction,
      categories,
      addCategory,
      deleteCategory,
      budgets,
      updateBudgets,
      accounts,
      addAccount,
      updateAccount,
      deleteAccount,
      transferFunds
    }),
    [
      transactions,
      addTransaction,
      deleteTransaction,
      categories,
      addCategory,
      deleteCategory,
      budgets,
      updateBudgets,
      accounts,
      addAccount,
      updateAccount,
      deleteAccount,
      transferFunds
    ]
  );

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
};