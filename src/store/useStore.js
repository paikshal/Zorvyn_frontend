import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { initialTransactions } from '../data/mockData';

const useStore = create(
  persist(
    (set) => ({
      transactions: initialTransactions,
      role: 'viewer', // 'viewer' or 'admin'
      filters: {
        search: '',
        type: 'all', // 'all', 'income', 'expense'
        sortBy: 'date', // 'date', 'amount'
        sortOrder: 'desc', // 'asc', 'desc'
      },

      // Actions
      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [
            { ...transaction, id: `t${Date.now()}` },
            ...state.transactions,
          ],
        })),

      updateTransaction: (updatedTransaction) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === updatedTransaction.id ? updatedTransaction : t
          ),
        })),

      setRole: (role) => set({ role }),

      setFilter: (key, value) =>
        set((state) => ({
          filters: { ...state.filters, [key]: value },
        })),
    }),
    {
      name: 'finance-dashboard-storage',
      partialize: (state) => ({
        transactions: state.transactions,
        role: state.role,
      }), // Only persist transactions and role
    }
  )
);

export default useStore;
