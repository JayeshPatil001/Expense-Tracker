import { useState, useEffect } from 'react'
import { format, addDays, addWeeks, addMonths, addYears } from 'date-fns'
import { MdAdd, MdEdit, MdDelete, MdAutorenew, MdTrendingDown, MdTrendingUp, MdAccountBalance, MdRepeat, MdPlayArrow } from 'react-icons/md'
import useTransactionStore from '../store/useTransactionStore'
import { transactionService } from '../services/transactionService'
import api from '../utils/api'
import Card from '../components/UI/Card'
import Modal from '../components/UI/Modal'
import Button from '../components/UI/Button'
import Badge from '../components/UI/Badge'
import TransactionForm from '../components/Transactions/TransactionForm'
import CategoryIcon from '../components/UI/CategoryIcon'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'
import './Recurring.css'

function getNextDate(tx) {
  // Use lastProcessedDate if available, otherwise original date
  const base = tx.lastProcessedDate ? new Date(tx.lastProcessedDate) : new Date(tx.date)
  switch (tx.recurringFreq) {
    case 'daily':   return addDays(base, 1)
    case 'weekly':  return addWeeks(base, 1)
    case 'monthly': return addMonths(base, 1)
    case 'yearly':  return addYears(base, 1)
    default:        return addMonths(base, 1)
  }
}

export default function Recurring() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [editTx,       setEditTx]       = useState(null)
  const [deleteTx,     setDeleteTx]     = useState(null)
  const [recurring,    setRecurring]    = useState([])
  const [loading,      setLoading]      = useState(false)
  const [processing,   setProcessing]   = useState(false)

  const { categories } = useTransactionStore()

  const fetchRecurring = async () => {
    setLoading(true)
    try {
      const res = await transactionService.getRecurring()
      setRecurring(res.transactions || [])
    } catch (err) {
      toast.error('Failed to load recurring transactions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRecurring() }, [])

  // Manually trigger the scheduler (useful for testing)
  const handleProcessNow = async () => {
    setProcessing(true)
    try {
      const res = await api.post('/transactions/process-recurring')
      toast.success(res.data.message || 'Recurring transactions processed!')
      fetchRecurring()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process')
    } finally {
      setProcessing(false)
    }
  }

  const monthlyExpenses = recurring
    .filter(t => t.type === 'expense' && t.recurringFreq === 'monthly')
    .reduce((s, t) => s + t.amount, 0)

  const monthlyIncome = recurring
    .filter(t => t.type === 'income' && t.recurringFreq === 'monthly')
    .reduce((s, t) => s + t.amount, 0)

  async function handleDelete() {
    try {
      await transactionService.deleteTransaction(deleteTx._id || deleteTx.id)
      toast.success('Removed')
      setDeleteTx(null)
      fetchRecurring()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  const freqColors = { daily: '#3b82f6', weekly: '#8b5cf6', monthly: '#6366f1', yearly: '#f59e0b' }

  return (
    <div className="recurring-page">
      <div className="recurring-header">
        <div>
          <h2 className="section-title">Recurring Transactions</h2>
          <p className="section-sub">Auto-creates transactions on their due date every day at midnight</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            variant="secondary"
            icon={<MdPlayArrow size={18} />}
            onClick={handleProcessNow}
            disabled={processing}
          >
            {processing ? 'Processing...' : 'Process Now'}
          </Button>
          <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowAddModal(true)}>
            Add Recurring
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="recurring-summary">
        <Card className="rec-summary-card">
          <div className="rec-sum-icon expense-icon"><MdTrendingDown size={20} /></div>
          <div>
            <p className="rec-sum-label">Monthly Expenses</p>
            <p className="rec-sum-value expense-value">{formatCurrency(monthlyExpenses)}</p>
            <p className="rec-sum-sub">{recurring.filter(t => t.type === 'expense').length} recurring</p>
          </div>
        </Card>
        <Card className="rec-summary-card">
          <div className="rec-sum-icon income-icon"><MdTrendingUp size={20} /></div>
          <div>
            <p className="rec-sum-label">Monthly Income</p>
            <p className="rec-sum-value income-value">{formatCurrency(monthlyIncome)}</p>
            <p className="rec-sum-sub">{recurring.filter(t => t.type === 'income').length} recurring</p>
          </div>
        </Card>
        <Card className="rec-summary-card">
          <div className="rec-sum-icon balance-icon"><MdAccountBalance size={20} /></div>
          <div>
            <p className="rec-sum-label">Net Recurring</p>
            <p className={`rec-sum-value ${monthlyIncome - monthlyExpenses >= 0 ? 'income-value' : 'expense-value'}`}>
              {formatCurrency(monthlyIncome - monthlyExpenses)}
            </p>
            <p className="rec-sum-sub">per month</p>
          </div>
        </Card>
        <Card className="rec-summary-card">
          <div className="rec-sum-icon count-icon"><MdRepeat size={20} /></div>
          <div>
            <p className="rec-sum-label">Total Recurring</p>
            <p className="rec-sum-value">{recurring.length}</p>
            <p className="rec-sum-sub">active schedules</p>
          </div>
        </Card>
      </div>

      {/* Recurring List */}
      {loading ? (
        <div className="rec-loading"><div className="spinner" /><p>Loading...</p></div>
      ) : recurring.length > 0 ? (
        <div className="recurring-list">
          {recurring.map(tx => {
            const cat      = categories.find(c => c._id === tx.category || c.id === tx.category || c.name === tx.category)
            const nextDate = getNextDate(tx)
            const isOverdue = nextDate < new Date()

            return (
              <Card key={tx._id || tx.id} className="rec-card">
                <div className="rec-card-left">
                  <div className="rec-icon" style={{ background: `${cat?.color}20`, color: cat?.color }}>
                    <CategoryIcon catId={tx.category} size={20} />
                  </div>
                  <div className="rec-info">
                    <div className="rec-title-row">
                      <p className="rec-desc">{tx.description || cat?.name || tx.category}</p>
                      <Badge color={freqColors[tx.recurringFreq]}>{tx.recurringFreq}</Badge>
                    </div>
                    <p className="rec-meta">
                      {cat?.name} •{' '}
                      <span style={{ color: isOverdue ? 'var(--warning)' : 'var(--text-muted)' }}>
                        Next: {format(nextDate, 'MMM d, yyyy')}
                        {isOverdue ? ' ⚠ Due' : ''}
                      </span>
                    </p>
                    {tx.lastProcessedDate && (
                      <p className="rec-last">
                        Last auto-created: {format(new Date(tx.lastProcessedDate), 'MMM d, yyyy')}
                      </p>
                    )}
                    {tx.note && <p className="rec-note">{tx.note}</p>}
                  </div>
                </div>
                <div className="rec-card-right">
                  <p className={`rec-amount ${tx.type === 'income' ? 'income-value' : 'expense-value'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <p className="rec-period">/{tx.recurringFreq}</p>
                  <div className="rec-actions">
                    <button className="action-btn edit-btn" onClick={() => setEditTx(tx)}>
                      <MdEdit size={15} />
                    </button>
                    <button className="action-btn delete-btn" onClick={() => setDeleteTx(tx)}>
                      <MdDelete size={15} />
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="recurring-empty">
          <div className="empty-icon-wrap">
            <MdRepeat size={40} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h3>No recurring transactions</h3>
          <p>Set up recurring transactions for bills, subscriptions, and regular income. They will be auto-created on their due date.</p>
          <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowAddModal(true)}>
            Add First Recurring
          </Button>
        </Card>
      )}

      {/* Modals */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Recurring Transaction">
        <TransactionForm onClose={() => { setShowAddModal(false); fetchRecurring() }} />
      </Modal>

      <Modal isOpen={!!editTx} onClose={() => setEditTx(null)} title="Edit Recurring Transaction">
        {editTx && <TransactionForm transaction={editTx} onClose={() => { setEditTx(null); fetchRecurring() }} />}
      </Modal>

      <Modal isOpen={!!deleteTx} onClose={() => setDeleteTx(null)} title="Remove Recurring" size="sm">
        <div className="confirm-delete">
          <div className="confirm-icon-wrap">
            <MdDelete size={36} style={{ color: 'var(--danger)' }} />
          </div>
          <p>Remove recurring schedule for <strong>"{deleteTx?.description || deleteTx?.category}"</strong>?</p>
          <p className="confirm-sub">Past auto-created transactions will remain.</p>
          <div className="confirm-actions">
            <Button variant="secondary" onClick={() => setDeleteTx(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Remove</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

      <div className="recurring-summary">
        <Card className="rec-summary-card">
          <div className="rec-sum-icon expense-icon"><MdTrendingDown size={20} /></div>
          <div>
            <p className="rec-sum-label">Monthly Expenses</p>
            <p className="rec-sum-value expense-value">{formatCurrency(monthlyExpenses)}</p>
            <p className="rec-sum-sub">{recurring.filter(t => t.type === 'expense').length} recurring</p>
          </div>
        </Card>
        <Card className="rec-summary-card">
          <div className="rec-sum-icon income-icon"><MdTrendingUp size={20} /></div>
          <div>
            <p className="rec-sum-label">Monthly Income</p>
            <p className="rec-sum-value income-value">{formatCurrency(monthlyIncome)}</p>
            <p className="rec-sum-sub">{recurring.filter(t => t.type === 'income').length} recurring</p>
          </div>
        </Card>
        <Card className="rec-summary-card">
          <div className="rec-sum-icon balance-icon"><MdAccountBalance size={20} /></div>
          <div>
            <p className="rec-sum-label">Net Recurring</p>
            <p className={`rec-sum-value ${monthlyIncome - monthlyExpenses >= 0 ? 'income-value' : 'expense-value'}`}>
              {formatCurrency(monthlyIncome - monthlyExpenses)}
            </p>
            <p className="rec-sum-sub">per month</p>
          </div>
        </Card>
        <Card className="rec-summary-card">
          <div className="rec-sum-icon count-icon"><MdRepeat size={20} /></div>
          <div>
            <p className="rec-sum-label">Total Recurring</p>
            <p className="rec-sum-value">{recurring.length}</p>
            <p className="rec-sum-sub">active schedules</p>
          </div>
        </Card>
      </div>

      {/* Recurring List */}
      {recurring.length > 0 ? (
        <div className="recurring-list">
          {recurring.map(tx => {
            const cat      = categories.find(c => c._id === tx.category || c.id === tx.category || c.name === tx.category)
            const nextDate = getNextDate(tx.date, tx.recurringFreq)

            return (
              <Card key={tx._id || tx.id} className="rec-card">
                <div className="rec-card-left">
                  <div className="rec-icon" style={{ background: `${cat?.color}20`, color: cat?.color }}>
                    <CategoryIcon catId={tx.category} size={20} />
                  </div>
                  <div className="rec-info">
                    <div className="rec-title-row">
                      <p className="rec-desc">{tx.description}</p>
                      <Badge color={freqColors[tx.recurringFreq]}>
                        {tx.recurringFreq}
                      </Badge>
                    </div>
                    <p className="rec-meta">
                      {cat?.name} • Next: {format(nextDate, 'MMM d, yyyy')}
                    </p>
                    {tx.note && <p className="rec-note">{tx.note}</p>}
                  </div>
                </div>
                <div className="rec-card-right">
                  <p className={`rec-amount ${tx.type === 'income' ? 'income-value' : 'expense-value'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <p className="rec-period">/{tx.recurringFreq}</p>
                  <div className="rec-actions">
                    <button className="action-btn edit-btn" onClick={() => setEditTx(tx)}>
                      <MdEdit size={15} />
                    </button>
                    <button className="action-btn delete-btn" onClick={() => setDeleteTx(tx)}>
                      <MdDelete size={15} />
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="recurring-empty">
          <div className="empty-icon-wrap">
            <MdRepeat size={40} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h3>No recurring transactions</h3>
          <p>Set up recurring transactions for bills, subscriptions, and regular income</p>
          <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowAddModal(true)}>
            Add First Recurring
          </Button>
        </Card>
      )}

      {/* Modals */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Recurring Transaction">
        <TransactionForm onClose={() => { setShowAddModal(false); fetchRecurring() }} />
      </Modal>

      <Modal isOpen={!!editTx} onClose={() => setEditTx(null)} title="Edit Recurring Transaction">
        {editTx && <TransactionForm transaction={editTx} onClose={() => { setEditTx(null); fetchRecurring() }} />}
      </Modal>

      <Modal isOpen={!!deleteTx} onClose={() => setDeleteTx(null)} title="Remove Recurring" size="sm">
        <div className="confirm-delete">
          <div className="confirm-icon-wrap">
            <MdDelete size={36} style={{ color: 'var(--danger)' }} />
          </div>
          <p>Remove recurring transaction <strong>"{deleteTx?.description}"</strong>?</p>
          <div className="confirm-actions">
            <Button variant="secondary" onClick={() => setDeleteTx(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Remove</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
