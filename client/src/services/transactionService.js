import api from '../utils/api'

export const transactionService = {
  // Get all transactions with filters
  getTransactions: async (filters = {}) => {
    const params = new URLSearchParams()
    
    if (filters.type && filters.type !== 'all') params.append('type', filters.type)
    if (filters.category && filters.category !== 'all') params.append('category', filters.category)
    if (filters.search) params.append('search', filters.search)
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
    if (filters.dateTo) params.append('dateTo', filters.dateTo)
    if (filters.sortBy) params.append('sortBy', filters.sortBy)
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)
    if (filters.page) params.append('page', filters.page)
    if (filters.limit) params.append('limit', filters.limit)

    const response = await api.get(`/transactions?${params.toString()}`)
    return response.data // Returns { success, message, transactions, pagination }
  },

  // Get single transaction
  getTransaction: async (id) => {
    const response = await api.get(`/transactions/${id}`)
    return response.data // Returns { success, message, transaction }
  },

  // Create transaction
  createTransaction: async (transactionData) => {
    const response = await api.post('/transactions', transactionData)
    return response.data // Returns { success, message, transaction }
  },

  // Update transaction
  updateTransaction: async (id, transactionData) => {
    const response = await api.put(`/transactions/${id}`, transactionData)
    return response.data // Returns { success, message, transaction }
  },

  // Delete transaction
  deleteTransaction: async (id) => {
    const response = await api.delete(`/transactions/${id}`)
    return response.data // Returns { success, message }
  },

  // Get transaction stats
  getStats: async (month, year) => {
    const params = new URLSearchParams()
    if (month) params.append('month', month)
    if (year) params.append('year', year)
    
    const response = await api.get(`/transactions/stats?${params.toString()}`)
    return response.data // Returns { success, message, stats }
  },

  // Get category breakdown
  getCategoryBreakdown: async (month, year) => {
    const params = new URLSearchParams()
    if (month) params.append('month', month)
    if (year) params.append('year', year)
    
    const response = await api.get(`/transactions/breakdown?${params.toString()}`)
    return response.data // Returns { success, message, breakdown }
  },

  // Get trends (last 6 months)
  getTrends: async () => {
    const response = await api.get('/transactions/trends')
    return response.data // Returns { success, message, trends }
  },

  // Export transactions
  exportTransactions: async (filters = {}) => {
    const params = new URLSearchParams()
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
    if (filters.dateTo) params.append('dateTo', filters.dateTo)
    if (filters.type && filters.type !== 'all') params.append('type', filters.type)
    
    const response = await api.get(`/transactions/export?${params.toString()}`, {
      responseType: 'blob',
    })
    return response.data // Returns CSV blob
  },
}
