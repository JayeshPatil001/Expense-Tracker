import api from '../utils/api'

export const budgetService = {
  // Get all budgets
  getBudgets: async () => {
    const response = await api.get('/budgets')
    return response.data
  },

  // Create budget
  createBudget: async (budgetData) => {
    const response = await api.post('/budgets', budgetData)
    return response.data
  },

  // Update budget
  updateBudget: async (id, budgetData) => {
    const response = await api.put(`/budgets/${id}`, budgetData)
    return response.data
  },

  // Delete budget
  deleteBudget: async (id) => {
    const response = await api.delete(`/budgets/${id}`)
    return response.data
  },

  // Get budget summary
  getBudgetSummary: async () => {
    const response = await api.get('/budgets/summary')
    return response.data
  },
}
