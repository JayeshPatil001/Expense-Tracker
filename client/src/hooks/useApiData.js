import { useState, useEffect } from 'react'
import { transactionService } from '../services/transactionService'
import { budgetService } from '../services/budgetService'
import { categoryService } from '../services/categoryService'
import { userService } from '../services/userService'
import useTransactionStore from '../store/useTransactionStore'
import toast from 'react-hot-toast'

// Hook to fetch and sync transactions
export const useTransactions = (filters = {}) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { setTransactions } = useTransactionStore()

  const fetchTransactions = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await transactionService.getTransactions(filters)
      // Backend returns { success, message, transactions, pagination }
      setTransactions(response.transactions)
      return response
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch transactions'
      setError(errorMsg)
      toast.error(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [JSON.stringify(filters)])

  return { loading, error, refetch: fetchTransactions }
}

// Hook to fetch and sync budgets
export const useBudgets = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { setBudgets } = useTransactionStore()

  const fetchBudgets = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await budgetService.getBudgets()
      // Backend returns { success, message, budgets }
      setBudgets(response.budgets)
      return response
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch budgets'
      setError(errorMsg)
      toast.error(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBudgets()
  }, [])

  return { loading, error, refetch: fetchBudgets }
}

// Hook to fetch and sync categories
export const useCategories = (type = null) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const { setCategories } = useTransactionStore()

  const fetchCategories = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await categoryService.getCategories(type)
      // Backend returns { success, message, categories }
      setCategories(response.categories)
      return response
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch categories'
      setError(errorMsg)
      toast.error(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [type])

  return { loading, error, refetch: fetchCategories }
}

// Hook to fetch dashboard data
export const useDashboard = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dashboardData, setDashboardData] = useState({
    summary: null,
    stats: null,
    breakdown: null,
    trends: null,
  })

  const fetchDashboard = async (month, year) => {
    setLoading(true)
    setError(null)
    try {
      const [summary, stats, breakdown, trends] = await Promise.all([
        userService.getDashboardSummary(),
        transactionService.getStats(month, year),
        transactionService.getCategoryBreakdown(month, year),
        transactionService.getTrends(),
      ])

      // Backend returns { success, message, summary/stats/breakdown/trends }
      setDashboardData({
        summary: summary.summary,
        stats: stats.stats,
        breakdown: breakdown.breakdown,
        trends: trends.trends,
      })

      return { summary, stats, breakdown, trends }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch dashboard data'
      setError(errorMsg)
      toast.error(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { loading, error, dashboardData, fetchDashboard }
}
