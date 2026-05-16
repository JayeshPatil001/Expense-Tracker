import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  MdTrendingUp, MdTrendingDown, MdAccountBalance, MdAdd,
  MdChevronLeft, MdChevronRight, MdReceipt
} from 'react-icons/md'
import useTransactionStore, { getId } from '../store/useTransactionStore'
import useAuthStore from '../store/useAuthStore'
import { useDashboard } from '../hooks/useApiData'
import Card from '../components/UI/Card'
import Modal from '../components/UI/Modal'
import TransactionForm from '../components/Transactions/TransactionForm'
import CategoryIcon from '../components/UI/CategoryIcon'
import { formatCurrency } from '../utils/formatters'
import './Dashboard.css'

const RADIAN = Math.PI / 180
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

/* ---------- Dashboard ---------- */
export default function Dashboard() {
  const [showAddModal, setShowAddModal] = useState(false)
  const { user } = useAuthStore()

  const {
    currentMonth, nextMonth, prevMonth,
    getMonthlyTransactions, categories,
  } = useTransactionStore()

  // Fetch dashboard data from API
  const { loading, dashboardData, fetchDashboard } = useDashboard()

  useEffect(() => {
    const month = currentMonth.getMonth() + 1
    const year = currentMonth.getFullYear()
    fetchDashboard(month, year)
  }, [currentMonth])

  const stats = dashboardData.stats || { income: 0, expenses: 0, balance: 0, count: 0 }
  const breakdown = dashboardData.breakdown || []
  const chartData = dashboardData.trends || []
  const recentTxs = getMonthlyTransactions().slice(0, 6)
  const budgets = [] // Will be populated from budget API

  // build the 4 summary cards dynamically
  const summaryCards = [
    {
      label: 'Total Income',
      value: formatCurrency(stats.income),
      icon: MdTrendingUp,
      color: 'var(--success)',
      bg: 'rgba(16, 185, 129, 0.1)',
      change: '+12%',
      positive: true,
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(stats.expenses),
      icon: MdTrendingDown,
      color: 'var(--danger)',
      bg: 'rgba(239, 68, 68, 0.1)',
      change: '-5%',
      positive: false,
    },
    {
      label: 'Net Balance',
      value: formatCurrency(stats.balance),
      icon: MdAccountBalance,
      color: stats.balance >= 0 ? 'var(--success)' : 'var(--danger)',
      bg: stats.balance >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
      change: stats.balance >= 0 ? 'Surplus' : 'Deficit',
      positive: stats.balance >= 0,
    },
    {
      label: 'Transactions',
      value: stats.count,
      icon: MdReceipt,
      color: 'var(--primary-light)',
      bg: 'rgba(99, 102, 241, 0.1)',
      change: 'This month',
      positive: true,
    },
  ]

  return (
    <div className="dashboard">
      {loading && (
        <div className="dashboard-loading">
          <div className="spinner" />
          <p>Loading dashboard...</p>
        </div>
      )}
      
      {/* Welcome + Month Nav */}
      <div className="dashboard-top">
        <div>
          <h2 className="welcome-text">
            Good {getGreeting()}, <span>{user?.name?.split(' ')[0] || 'there'}!</span>
          </h2>
          <p className="welcome-sub">Here's your financial overview</p>
        </div>
        <div className="month-nav">
          <button className="month-btn" onClick={prevMonth} aria-label="Previous month">
            <MdChevronLeft size={20} />
          </button>
          <span className="month-label">{format(currentMonth, 'MMMM yyyy')}</span>
          <button className="month-btn" onClick={nextMonth} aria-label="Next month">
            <MdChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* summary cards */}
      <div className="stat-cards">
        {summaryCards.map((card) => (
          <Card key={card.label} className="stat-card animate-fade-in">
            <div className="stat-card-top">
              <div className="stat-icon" style={{ background: card.bg, color: card.color }}>
                <card.icon size={22} />
              </div>
              <span className={`stat-change ${card.positive ? 'positive' : 'negative'}`}>
                {card.change}
              </span>
            </div>
            <p className="stat-value" style={{ color: card.color }}>{card.value}</p>
            <p className="stat-label">{card.label}</p>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Area Chart */}
        <Card className="chart-card chart-large">
          <div className="chart-header">
            <h3 className="chart-title">Income vs Expenses</h3>
            <span className="chart-subtitle">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 13, color: 'var(--text-secondary)' }} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2} fill="url(#incomeGrad)" />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Pie Chart */}
        <Card className="chart-card chart-small">
          <div className="chart-header">
            <h3 className="chart-title">Spending by Category</h3>
            <span className="chart-subtitle">{format(currentMonth, 'MMM yyyy')}</span>
          </div>
          {breakdown.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={breakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="amount"
                    labelLine={false}
                    label={renderCustomLabel}
                  >
                    {breakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pie-legend">
                {breakdown.slice(0, 5).map((item) => (
                  <div key={item.category} className="pie-legend-item">
                    <span className="pie-dot" style={{ background: item.color }} />
                    <span className="pie-name">{item.icon} {item.name}</span>
                    <span className="pie-amount">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-chart">No expenses this month</div>
          )}
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="bottom-row">
        {/* Recent Transactions */}
        <Card className="recent-card">
          <div className="chart-header">
            <h3 className="chart-title">Recent Transactions</h3>
            <a href="/transactions" className="view-all-link">View all</a>
          </div>
          <div className="recent-list">
            {recentTxs.length > 0 ? recentTxs.map((tx) => {
              const cat = categories.find(c => getId(c) === tx.category || c.name === tx.category)
              return (
                <div key={getId(tx)} className="recent-item">
                  <div className="recent-icon" style={{ background: `${cat?.color}20`, color: cat?.color }}>
                    <CategoryIcon catId={tx.category} size={18} />
                  </div>
                  <div className="recent-info">
                    <p className="recent-desc">{tx.description}</p>
                    <p className="recent-meta">{cat?.name} • {format(new Date(tx.date), 'MMM d')}</p>
                  </div>
                  <span className={`recent-amount ${tx.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>
              )
            }) : (
              <div className="empty-state">No transactions this month</div>
            )}
          </div>
        </Card>

        {/* Budget Overview */}
        <Card className="budget-card">
          <div className="chart-header">
            <h3 className="chart-title">Budget Overview</h3>
            <a href="/budget" className="view-all-link">Manage</a>
          </div>
          <div className="budget-list">
            {budgets.length > 0 ? budgets.map((b) => {
              const cat = categories.find(c => getId(c) === b.category || c.name === b.category)
              return (
                <div key={getId(b)} className="budget-item">
                  <div className="budget-item-top">
                    <span className="budget-cat">
                      <CategoryIcon catId={b.category} size={15} />
                      {cat?.name || b.category}
                    </span>
                    <span className={`budget-pct ${b.isOver ? 'over-budget' : ''}`}>
                      {formatCurrency(b.spent)} / {formatCurrency(b.amount)}
                    </span>
                  </div>
                  <div className="budget-bar-bg">
                    <div
                      className={`budget-bar-fill ${b.isOver ? 'bar-over' : b.percentage > 80 ? 'bar-warning' : 'bar-ok'}`}
                      style={{ width: `${b.percentage}%` }}
                    />
                  </div>
                </div>
              )
            }) : (
              <div className="empty-state">No budgets yet</div>
            )}
          </div>
        </Card>
      </div>

      {/* FAB */}
      <button className="fab" onClick={() => setShowAddModal(true)} aria-label="Add transaction">
        <MdAdd size={26} />
      </button>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Transaction">
        <TransactionForm onClose={() => setShowAddModal(false)} />
      </Modal>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
