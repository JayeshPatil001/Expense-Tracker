import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addMonths, subMonths, format, isWithinInterval, startOfMonth, endOfMonth } from 'date-fns'

// Default categories — used as fallback when backend is not connected
export const DEFAULT_CATEGORIES = [
  { _id: 'food',          name: 'Food & Dining',    color: '#f59e0b', type: 'expense', isDefault: true },
  { _id: 'transport',     name: 'Transport',         color: '#3b82f6', type: 'expense', isDefault: true },
  { _id: 'shopping',      name: 'Shopping',          color: '#ec4899', type: 'expense', isDefault: true },
  { _id: 'entertainment', name: 'Entertainment',     color: '#8b5cf6', type: 'expense', isDefault: true },
  { _id: 'bills',         name: 'Bills & Utilities', color: '#ef4444', type: 'expense', isDefault: true },
  { _id: 'health',        name: 'Health & Medical',  color: '#10b981', type: 'expense', isDefault: true },
  { _id: 'education',     name: 'Education',         color: '#06b6d4', type: 'expense', isDefault: true },
  { _id: 'travel',        name: 'Travel',            color: '#f97316', type: 'expense', isDefault: true },
  { _id: 'housing',       name: 'Housing & Rent',    color: '#84cc16', type: 'expense', isDefault: true },
  { _id: 'personal',      name: 'Personal Care',     color: '#a78bfa', type: 'expense', isDefault: true },
  { _id: 'other',         name: 'Other',             color: '#94a3b8', type: 'expense', isDefault: true },
  { _id: 'salary',        name: 'Salary',            color: '#10b981', type: 'income',  isDefault: true },
  { _id: 'freelance',     name: 'Freelance',         color: '#06b6d4', type: 'income',  isDefault: true },
  { _id: 'investment',    name: 'Investment',        color: '#f59e0b', type: 'income',  isDefault: true },
  { _id: 'gift',          name: 'Gift',              color: '#ec4899', type: 'income',  isDefault: true },
  { _id: 'other_income',  name: 'Other Income',      color: '#84cc16', type: 'income',  isDefault: true },
]

// tiny helper — works whether the object came from mongo (_id) or was created locally (id)
export const getId = (item) => item?._id || item?.id || ''

const useTransactionStore = create(
  persist(
    (set, get) => ({
      transactions: [],
      budgets: [],
      categories: DEFAULT_CATEGORIES,
      currentMonth: new Date(),
      filters: {
        search: '',
        type: 'all',
        category: 'all',
        dateFrom: '',
        dateTo: '',
        sortBy: 'date',
        sortOrder: 'desc',
      },

      // Setters for data loaded from API
      setTransactions: (transactions) => set({ transactions }),
      setBudgets: (budgets) => set({ budgets }),
      setCategories: (categories) => set({ categories }),

      // Month navigation
      setCurrentMonth: (date) => set({ currentMonth: date }),
      nextMonth: () => set((s) => ({ currentMonth: addMonths(s.currentMonth, 1) })),
      prevMonth: () => set((s) => ({ currentMonth: subMonths(s.currentMonth, 1) })),

      // Filters
      setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
      resetFilters: () => set({
        filters: {
          search: '', type: 'all', category: 'all',
          dateFrom: '', dateTo: '', sortBy: 'date', sortOrder: 'desc',
        }
      }),

      // Transactions CRUD
      addTransaction: (transaction) => {
        set((s) => ({ transactions: [transaction, ...s.transactions] }))
      },
      updateTransaction: (id, data) => {
        set((s) => ({
          transactions: s.transactions.map((t) =>
            getId(t) === id ? { ...t, ...data } : t
          )
        }))
      },
      deleteTransaction: (id) => {
        set((s) => ({
          transactions: s.transactions.filter((t) => getId(t) !== id)
        }))
      },

      // Budgets CRUD
      addBudget: (budget) => {
        set((s) => ({ budgets: [budget, ...s.budgets] }))
      },
      updateBudget: (id, data) => {
        set((s) => ({
          budgets: s.budgets.map((b) =>
            getId(b) === id ? { ...b, ...data } : b
          )
        }))
      },
      deleteBudget: (id) => {
        set((s) => ({
          budgets: s.budgets.filter((b) => getId(b) !== id)
        }))
      },

      // Categories CRUD
      addCategory: (category) => {
        const newCat = { ...category, _id: Date.now().toString(), isDefault: false }
        set((s) => ({ categories: [...s.categories, newCat] }))
      },
      deleteCategory: (id) => {
        set((s) => ({
          categories: s.categories.filter((c) => getId(c) !== id)
        }))
      },

      // ─── Computed getters ───────────────────────────────────────────────

      getFilteredTransactions: () => {
        const { transactions, filters } = get()
        let result = [...transactions]

        if (filters.search) {
          const q = filters.search.toLowerCase()
          result = result.filter((t) =>
            t.description?.toLowerCase().includes(q) ||
            t.note?.toLowerCase().includes(q)
          )
        }
        if (filters.type !== 'all') result = result.filter((t) => t.type === filters.type)
        if (filters.category !== 'all') result = result.filter((t) => t.category === filters.category)
        if (filters.dateFrom) result = result.filter((t) => {
          const d = (t.dateFormatted || t.date || '').toString().slice(0, 10)
          return d >= filters.dateFrom
        })
        if (filters.dateTo) result = result.filter((t) => {
          const d = (t.dateFormatted || t.date || '').toString().slice(0, 10)
          return d <= filters.dateTo
        })

        result.sort((a, b) => {
          let valA, valB
          if (filters.sortBy === 'date') {
            valA = new Date(a.date).getTime()
            valB = new Date(b.date).getTime()
          } else if (filters.sortBy === 'amount') {
            valA = a.amount; valB = b.amount
          } else {
            valA = a.description?.toLowerCase() || ''
            valB = b.description?.toLowerCase() || ''
          }
          if (filters.sortOrder === 'asc') return valA > valB ? 1 : -1
          return valA < valB ? 1 : -1
        })

        return result
      },

      getMonthlyTransactions: (date) => {
        const { transactions } = get()
        const d = date || get().currentMonth
        const start = startOfMonth(d)
        const end = endOfMonth(d)
        return transactions.filter((t) => {
          const txDate = new Date(t.date)
          return isWithinInterval(txDate, { start, end })
        })
      },

      getMonthlyStats: (date) => {
        const txs = get().getMonthlyTransactions(date)
        const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
        const expenses = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
        return { income, expenses, balance: income - expenses, count: txs.length }
      },

      getCategoryBreakdown: (date) => {
        const { categories } = get()
        const txs = get().getMonthlyTransactions(date).filter((t) => t.type === 'expense')
        const map = {}
        txs.forEach((t) => {
          if (!map[t.category]) map[t.category] = 0
          map[t.category] += t.amount
        })
        return Object.entries(map).map(([catKey, amount]) => {
          const cat = categories.find((c) =>
            c.name === catKey || getId(c) === catKey
          ) || { name: catKey, color: '#94a3b8' }
          return { category: catKey, name: cat.name, color: cat.color, icon: cat.icon, amount }
        }).sort((a, b) => b.amount - a.amount)
      },

      getLast6MonthsData: () => {
        const months = []
        for (let i = 5; i >= 0; i--) {
          const date = subMonths(new Date(), i)
          const stats = get().getMonthlyStats(date)
          months.push({
            month: format(date, 'MMM'),
            income: stats.income,
            expenses: stats.expenses,
            balance: stats.balance,
          })
        }
        return months
      },

      getBudgetStatus: () => {
        const { budgets } = get()
        const breakdown = get().getCategoryBreakdown()
        return budgets.map((b) => {
          const spent = breakdown.find((c) => c.category === b.category)?.amount || 0
          const percentage = b.amount > 0 ? (spent / b.amount) * 100 : 0
          return { ...b, spent, percentage: Math.min(percentage, 100), isOver: spent > b.amount }
        })
      },

      getTotalStats: () => {
        const { transactions } = get()
        const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
        const expenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
        return { income, expenses, balance: income - expenses }
      },
    }),
    {
      name: 'expense-tracker-data',
      // Only persist categories and budgets locally, not transactions (those come from API)
      partialize: (state) => ({
        categories: state.categories,
        budgets: state.budgets,
        transactions: state.transactions,
      }),
    }
  )
)

export default useTransactionStore
