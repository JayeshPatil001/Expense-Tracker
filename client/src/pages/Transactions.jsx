import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { MdAdd, MdSearch, MdFilterList, MdEdit, MdDelete,
  MdTrendingUp, MdTrendingDown, MdClose, MdFileDownload, MdAccountBalance, MdBarChart, MdInbox } from 'react-icons/md'
import useTransactionStore, { getId } from '../store/useTransactionStore'
import { useTransactions, useCategories } from '../hooks/useApiData'
import { transactionService } from '../services/transactionService'
import Card from '../components/UI/Card'
import Modal from '../components/UI/Modal'
import Button from '../components/UI/Button'
import Badge from '../components/UI/Badge'
import TransactionForm from '../components/Transactions/TransactionForm'
import CategoryIcon from '../components/UI/CategoryIcon'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'
import './Transactions.css'

export default function Transactions() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [editTx, setEditTx]     = useState(null)
  const [deleteTx, setDeleteTx] = useState(null)
  const [showFilters, setShowFilters] = useState(false)

  const { filters, setFilters, resetFilters, getFilteredTransactions, categories } = useTransactionStore()

  // Fetch transactions and categories from API
  const { loading: txLoading, refetch: refetchTransactions } = useTransactions(filters)
  const { loading: catLoading } = useCategories()

  const transactions = getFilteredTransactions()

  const income   = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const hasFilters = filters.search || filters.type !== 'all' || filters.category !== 'all' || filters.dateFrom || filters.dateTo

  async function handleDelete() {
    try {
      await transactionService.deleteTransaction(getId(deleteTx))
      await refetchTransactions()
      toast.success('Transaction deleted')
      setDeleteTx(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete transaction')
    }
  }

  async function exportCSV() {
    try {
      const blob = await transactionService.exportTransactions(filters)
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Exported!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to export transactions')
    }
  }

  return (
    <div className="transactions-page">
      {/* Summary */}
      <div className="tx-summary">
        <Card className="tx-summary-card income-card">
          <div className="summary-icon"><MdTrendingUp size={20} /></div>
          <div>
            <p className="summary-label">Total Income</p>
            <p className="summary-value income-value">{formatCurrency(income)}</p>
          </div>
        </Card>
        <Card className="tx-summary-card expense-card">
          <div className="summary-icon expense-icon"><MdTrendingDown size={20} /></div>
          <div>
            <p className="summary-label">Total Expenses</p>
            <p className="summary-value expense-value">{formatCurrency(expenses)}</p>
          </div>
        </Card>
        <Card className="tx-summary-card">
          <div className="summary-icon balance-icon"><MdAccountBalance size={20} /></div>
          <div>
            <p className="summary-label">Net Balance</p>
            <p className={`summary-value ${income - expenses >= 0 ? 'income-value' : 'expense-value'}`}>
              {formatCurrency(income - expenses)}
            </p>
          </div>
        </Card>
        <Card className="tx-summary-card">
          <div className="summary-icon count-icon"><MdBarChart size={20} /></div>
          <div>
            <p className="summary-label">Transactions</p>
            <p className="summary-value">{transactions.length}</p>
          </div>
        </Card>
      </div>

      {/* Toolbar */}
      <Card className="tx-toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <MdSearch size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search transactions..."
              className="search-input"
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
            />
            {filters.search && (
              <button className="search-clear" onClick={() => setFilters({ search: '' })}>
                <MdClose size={16} />
              </button>
            )}
          </div>
          <Button
            variant={showFilters ? 'primary' : 'secondary'}
            icon={<MdFilterList size={18} />}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters {hasFilters && <span className="filter-badge">●</span>}
          </Button>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </div>
        <div className="toolbar-right">
          <Button variant="secondary" icon={<MdFileDownload size={18} />} onClick={exportCSV}>
            Export
          </Button>
          <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowAddModal(true)}>
            Add Transaction
          </Button>
        </div>
      </Card>

      {/* Filters Panel */}
      {showFilters && (
        <Card className="filters-panel animate-fade-in">
          <div className="filters-grid">
            <div className="filter-group">
              <label className="filter-label">Type</label>
              <select className="filter-select" value={filters.type} onChange={(e) => setFilters({ type: e.target.value })}>
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="filter-group">
              <label className="filter-label">Category</label>
              <select className="filter-select" value={filters.category} onChange={(e) => setFilters({ category: e.target.value })}>
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={getId(c)} value={getId(c)}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <label className="filter-label">From Date</label>
              <input type="date" className="filter-select" value={filters.dateFrom} onChange={(e) => setFilters({ dateFrom: e.target.value })} />
            </div>
            <div className="filter-group">
              <label className="filter-label">To Date</label>
              <input type="date" className="filter-select" value={filters.dateTo} onChange={(e) => setFilters({ dateTo: e.target.value })} />
            </div>
            <div className="filter-group">
              <label className="filter-label">Sort By</label>
              <select className="filter-select" value={filters.sortBy} onChange={(e) => setFilters({ sortBy: e.target.value })}>
                <option value="date">Date</option>
                <option value="amount">Amount</option>
                <option value="description">Description</option>
              </select>
            </div>
            <div className="filter-group">
              <label className="filter-label">Order</label>
              <select className="filter-select" value={filters.sortOrder} onChange={(e) => setFilters({ sortOrder: e.target.value })}>
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        </Card>
      )}

      {/* Transactions Table */}
      <Card className="tx-table-card">
        {txLoading || catLoading ? (
          <div className="tx-loading">
            <div className="spinner" />
            <p>Loading transactions...</p>
          </div>
        ) : transactions.length > 0 ? (
          <div className="tx-table-wrapper">
            <table className="tx-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const cat = categories.find((c) => getId(c) === tx.category || c.name === tx.category)
                  return (
                    <tr key={getId(tx)} className="tx-row">
                      <td>
                        <div className="tx-cell-main">
                          <div className="tx-cat-icon" style={{ background: `${cat?.color}20`, color: cat?.color }}>
                            <CategoryIcon catId={tx.category} size={17} />
                          </div>
                          <div>
                            <p className="tx-desc">{tx.description}</p>
                            {tx.note && <p className="tx-note">{tx.note}</p>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge color={cat?.color}>{cat?.name || tx.category}</Badge>
                      </td>
                      <td className="tx-date">{format(new Date(tx.date), 'MMM d, yyyy')}</td>
                      <td>
                        <Badge color={tx.type === 'income' ? '#10b981' : '#ef4444'}>
                          {tx.type === 'income' ? '↑' : '↓'} {tx.type}
                        </Badge>
                      </td>
                      <td className={`tx-amount text-right ${tx.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                      <td className="text-right">
                        <div className="tx-actions">
                          <button className="action-btn edit-btn" onClick={() => setEditTx(tx)} aria-label="Edit">
                            <MdEdit size={16} />
                          </button>
                          <button className="action-btn delete-btn" onClick={() => setDeleteTx(tx)} aria-label="Delete">
                            <MdDelete size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="tx-empty">
            <div className="empty-icon-wrap">
              <MdInbox size={48} style={{ color: 'var(--text-muted)' }} />
            </div>
            <h3>No transactions found</h3>
            <p>Try adjusting your filters or add a new transaction</p>
            <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowAddModal(true)}>
              Add Transaction
            </Button>
          </div>
        )}
      </Card>

      {/* Modals */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Transaction">
        <TransactionForm onClose={() => { setShowAddModal(false); refetchTransactions(); }} />
      </Modal>

      <Modal isOpen={!!editTx} onClose={() => setEditTx(null)} title="Edit Transaction">
        {editTx && <TransactionForm transaction={editTx} onClose={() => { setEditTx(null); refetchTransactions(); }} />}
      </Modal>

      <Modal isOpen={!!deleteTx} onClose={() => setDeleteTx(null)} title="Delete Transaction" size="sm">
        <div className="confirm-delete">
          <div className="confirm-icon-wrap">
            <MdDelete size={36} style={{ color: 'var(--danger)' }} />
          </div>
          <p>Are you sure you want to delete <strong>"{deleteTx?.description}"</strong>?</p>
          <p className="confirm-sub">This action cannot be undone.</p>
          <div className="confirm-actions">
            <Button variant="secondary" onClick={() => setDeleteTx(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
