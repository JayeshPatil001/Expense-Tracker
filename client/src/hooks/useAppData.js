import { useEffect, useState } from 'react'
import api from '../utils/api'
import useTransactionStore from '../store/useTransactionStore'
import useAuthStore from '../store/useAuthStore'

// loads all user data from backend after login
export default function useAppData() {
  const [loading, setLoading] = useState(true)
  const { isAuthenticated } = useAuthStore()
  const { setTransactions, setCategories, setBudgets } = useTransactionStore()

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }

    async function fetchAll() {
      setLoading(true)
      try {
        const [txRes, catRes, budgetRes] = await Promise.all([
          api.get('/transactions?limit=200'),
          api.get('/categories'),
          api.get('/budgets'),
        ])
        setTransactions(txRes.data.transactions || [])
        setCategories(catRes.data.categories || [])
        setBudgets(budgetRes.data.budgets || [])
      } catch (err) {
        console.error('Failed to load app data:', err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [isAuthenticated])

  return { loading }
}
