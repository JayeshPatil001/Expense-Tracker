import { useState, useEffect } from 'react'
import { MdAdd, MdEdit, MdDelete, MdAccountBalance } from 'react-icons/md'
import { useForm } from 'react-hook-form'
import useTransactionStore, { getId } from '../store/useTransactionStore'
import { useBudgets, useCategories } from '../hooks/useApiData'
import { budgetService } from '../services/budgetService'
import Card from '../components/UI/Card'
import Modal from '../components/UI/Modal'
import Button from '../components/UI/Button'
import Badge from '../components/UI/Badge'
import CategoryIcon from '../components/UI/CategoryIcon'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'
import './Budget.css'

// small form used for both create and edit
function BudgetForm({ budget, onClose, onSuccess }) {
  const { categories, budgets } = useTransactionStore()
  const [loading, setLoading] = useState(false)

  // only expense categories make sense for budgets
  const expenseCats  = categories.filter(c => c.type === 'expense')
  const usedCats     = budgets.map(b => b.category)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      category: budget?.category || '',
      amount:   budget?.amount   || '',
      period:   budget?.period   || 'monthly',
    }
  })

  async function onSubmit(data) {
    setLoading(true)
    try {
      const payload = { ...data, amount: parseFloat(data.amount) }
      
      if (budget) {
        await budgetService.updateBudget(getId(budget), payload)
        toast.success('Budget updated!')
      } else {
        await budgetService.createBudget(payload)
        toast.success('Budget created!')
      }
      
      onSuccess() // Refetch budgets
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save budget')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="budget-form">
      <div className="form-group">
        <label className="form-label">Category *</label>
        <select
          className={`form-input ${errors.category ? 'input-error' : ''}`}
          {...register('category', { required: 'Category is required' })}
        >
          <option value="">Select category</option>
          {expenseCats
            .filter(c => budget ? true : !usedCats.includes(getId(c)) && !usedCats.includes(c.name))
            .map(c => (
              <option key={getId(c)} value={getId(c)}>{c.name}</option>
            ))}
        </select>
        {errors.category && <span className="form-error">{errors.category.message}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Budget Amount *</label>
        <div className="input-wrapper">
          <span className="input-prefix">$</span>
          <input
            type="number"
            step="0.01"
            min="1"
            className={`form-input input-with-prefix ${errors.amount ? 'input-error' : ''}`}
            placeholder="0.00"
            {...register('amount', {
              required: 'Amount is required',
              min: { value: 1, message: 'Must be at least $1' }
            })}
          />
        </div>
        {errors.amount && <span className="form-error">{errors.amount.message}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Period</label>
        <select className="form-input" {...register('period')}>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving...' : budget ? 'Update Budget' : 'Create Budget'}
        </Button>
      </div>
    </form>
  )
}

export default function Budget() {
  const [showModal,    setShowModal]    = useState(false)
  const [editBudget,   setEditBudget]   = useState(null)
  const [deleteBudget, setDeleteBudget] = useState(null)

  const { getBudgetStatus, categories, budgets } = useTransactionStore()
  
  // Fetch budgets and categories from API
  const { loading: budgetsLoading, refetch: refetchBudgets } = useBudgets()
  const { loading: categoriesLoading } = useCategories()

  const allBudgets = getBudgetStatus()

  const totalBudget    = allBudgets.reduce((s, b) => s + b.amount, 0)
  const totalSpent     = allBudgets.reduce((s, b) => s + b.spent,  0)
  const overCount      = allBudgets.filter(b => b.isOver).length
  const remaining      = totalBudget - totalSpent

  async function handleDelete() {
    try {
      await budgetService.deleteBudget(getId(deleteBudget))
      await refetchBudgets()
      toast.success('Budget deleted')
      setDeleteBudget(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete budget')
    }
  }

  // look up category by id or name — handles both local and mongo data
  const findCat = key => categories.find(c => getId(c) === key || c.name === key)

  return (
    <div className="budget-page">
      {/* Loading State */}
      {(budgetsLoading || categoriesLoading) && (
        <div className="budget-loading">
          <div className="spinner" />
          <p>Loading budgets...</p>
        </div>
      )}

      {/* Overview */}
      <div className="budget-overview">
        <Card className="budget-overview-card">
          <p className="overview-label">Total Budget</p>
          <p className="overview-value">{formatCurrency(totalBudget)}</p>
          <p className="overview-sub">per month</p>
        </Card>
        <Card className="budget-overview-card">
          <p className="overview-label">Total Spent</p>
          <p className="overview-value spent-value">{formatCurrency(totalSpent)}</p>
          <p className="overview-sub">
            {totalBudget > 0 ? `${((totalSpent / totalBudget) * 100).toFixed(0)}% of budget` : 'No budget set'}
          </p>
        </Card>
        <Card className="budget-overview-card">
          <p className="overview-label">Remaining</p>
          <p className={`overview-value ${remaining >= 0 ? 'remaining-ok' : 'remaining-over'}`}>
            {formatCurrency(Math.abs(remaining))}
          </p>
          <p className="overview-sub">
            {remaining >= 0 ? 'left to spend' : 'over budget'}
          </p>
        </Card>
        <Card className="budget-overview-card">
          <p className="overview-label">Over Budget</p>
          <p className={`overview-value ${overCount > 0 ? 'over-value' : 'ok-value'}`}>
            {overCount}
          </p>
          <p className="overview-sub">
            {overCount === 0 ? 'All on track!' : 'categories exceeded'}
          </p>
        </Card>
      </div>

      {/* Header */}
      <div className="budget-header">
        <div>
          <h2 className="section-title">Budget Categories</h2>
          <p className="section-sub">Set spending limits for each category</p>
        </div>
        <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowModal(true)}>
          Add Budget
        </Button>
      </div>

      {/* Budget Cards */}
      {allBudgets.length > 0 ? (
        <div className="budget-cards">
          {allBudgets.map(b => {
            const cat      = findCat(b.category)
            const leftover = b.amount - b.spent
            const barColor = b.isOver ? 'var(--danger)' : b.percentage > 80 ? 'var(--warning)' : 'var(--success)'

            return (
              <Card key={getId(b)} className="budget-detail-card">
                <div className="bdc-header">
                  <div className="bdc-cat">
                    <div className="bdc-icon" style={{ background: `${cat?.color || '#94a3b8'}20`, color: cat?.color || '#94a3b8' }}>
                      <CategoryIcon catId={b.category} size={20} />
                    </div>
                    <div>
                      <p className="bdc-name">{cat?.name || b.category}</p>
                      <Badge color={b.isOver ? '#ef4444' : b.percentage > 80 ? '#f59e0b' : '#10b981'}>
                        {b.isOver ? 'Over budget' : b.percentage > 80 ? 'Near limit' : 'On track'}
                      </Badge>
                    </div>
                  </div>
                  <div className="bdc-actions">
                    <button className="action-btn edit-btn" onClick={() => setEditBudget(b)}>
                      <MdEdit size={15} />
                    </button>
                    <button className="action-btn delete-btn" onClick={() => setDeleteBudget(b)}>
                      <MdDelete size={15} />
                    </button>
                  </div>
                </div>

                <div className="bdc-amounts">
                  <div className="bdc-amount-item">
                    <span className="bdc-amount-label">Spent</span>
                    <span className="bdc-amount-value" style={{ color: barColor }}>{formatCurrency(b.spent)}</span>
                  </div>
                  <div className="bdc-amount-item">
                    <span className="bdc-amount-label">Budget</span>
                    <span className="bdc-amount-value">{formatCurrency(b.amount)}</span>
                  </div>
                  <div className="bdc-amount-item">
                    <span className="bdc-amount-label">{leftover >= 0 ? 'Remaining' : 'Over by'}</span>
                    <span className="bdc-amount-value" style={{ color: leftover >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {formatCurrency(Math.abs(leftover))}
                    </span>
                  </div>
                </div>

                <div className="bdc-bar-section">
                  <div className="bdc-bar-bg">
                    <div className="bdc-bar-fill" style={{ width: `${b.percentage}%`, background: barColor }} />
                  </div>
                  <span className="bdc-pct" style={{ color: barColor }}>{b.percentage.toFixed(0)}%</span>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="budget-empty">
          <div className="empty-icon-wrap">
            <MdAccountBalance size={40} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h3>No budgets set</h3>
          <p>Create budgets to track your spending limits</p>
          <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowModal(true)}>
            Create First Budget
          </Button>
        </Card>
      )}

      {/* Modals */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Budget" size="sm">
        <BudgetForm onClose={() => setShowModal(false)} onSuccess={refetchBudgets} />
      </Modal>

      <Modal isOpen={!!editBudget} onClose={() => setEditBudget(null)} title="Edit Budget" size="sm">
        {editBudget && <BudgetForm budget={editBudget} onClose={() => setEditBudget(null)} onSuccess={refetchBudgets} />}
      </Modal>

      <Modal isOpen={!!deleteBudget} onClose={() => setDeleteBudget(null)} title="Delete Budget" size="sm">
        <div className="confirm-delete">
          <div className="confirm-icon-wrap">
            <MdDelete size={36} style={{ color: 'var(--danger)' }} />
          </div>
          <p>
            Delete budget for{' '}
            <strong>{findCat(deleteBudget?.category)?.name || deleteBudget?.category}</strong>?
          </p>
          <div className="confirm-actions">
            <Button variant="secondary" onClick={() => setDeleteBudget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
