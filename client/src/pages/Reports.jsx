import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { MdFileDownload, MdTrendingUp, MdTrendingDown } from 'react-icons/md'
import useTransactionStore from '../store/useTransactionStore'
import { transactionService } from '../services/transactionService'
import Card from '../components/UI/Card'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'
import './Reports.css'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {formatCurrency(p.value)}</p>
      ))}
    </div>
  )
}

export default function Reports() {
  const { getLast6MonthsData, getCategoryBreakdown, transactions } = useTransactionStore()

  const chartData    = getLast6MonthsData()
  const breakdown    = getCategoryBreakdown()
  const topCats      = breakdown.slice(0, 6)
  const now          = new Date()
  const prevMonth    = subMonths(now, 1)

  // helper to get income/expense totals for any month
  function monthStats(date) {
    const from = startOfMonth(date).toISOString().split('T')[0]
    const to   = endOfMonth(date).toISOString().split('T')[0]
    const txs  = transactions.filter(t => {
      const d = new Date(t.date).toISOString().split('T')[0]
      return d >= from && d <= to
    })
    const inc  = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const exp  = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { income: inc, expenses: exp, balance: inc - exp }
  }

  const curr = monthStats(now)
  const prev = monthStats(prevMonth)

  const expChange = prev.expenses > 0 ? ((curr.expenses - prev.expenses) / prev.expenses) * 100 : 0
  const incChange = prev.income  > 0 ? ((curr.income  - prev.income)  / prev.income)  * 100 : 0

  // build daily spending data for current month
  const dailySpending = (() => {
    const from = startOfMonth(now).toISOString().split('T')[0]
    const to   = endOfMonth(now).toISOString().split('T')[0]
    const map  = {}
    transactions
      .filter(t => t.type === 'expense' && t.date >= from && t.date <= to)
      .forEach(t => {
        const day = format(new Date(t.date), 'd')
        map[day]  = (map[day] || 0) + t.amount
      })
    return Object.entries(map)
      .map(([day, amount]) => ({ day, amount }))
      .sort((a, b) => parseInt(a.day) - parseInt(b.day))
  })()

  async function exportReport() {
    try {
      const blob = await transactionService.exportTransactions()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = `transactions-${format(now, 'yyyy-MM')}.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Report exported!')
    } catch (err) {
      toast.error('Failed to export report')
    }
  }

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h2 className="section-title">Financial Reports</h2>
          <p className="section-sub">Analyze your spending patterns and trends</p>
        </div>
        <button className="export-btn" onClick={exportReport}>
          <MdFileDownload size={18} /> Export Report
        </button>
      </div>

      {/* Month Comparison */}
      <div className="comparison-cards">
        <Card className="comparison-card">
          <div className="comp-header">
            <span className="comp-label">Income Change</span>
            <span className={`comp-badge ${incChange >= 0 ? 'badge-up' : 'badge-down'}`}>
              {incChange >= 0 ? <MdTrendingUp size={14} /> : <MdTrendingDown size={14} />}
              {Math.abs(incChange).toFixed(1)}%
            </span>
          </div>
          <div className="comp-values">
            <div>
              <p className="comp-month">{format(now, 'MMM')}</p>
              <p className="comp-value income-value">{formatCurrency(curr.income)}</p>
            </div>
            <div className="comp-arrow">→</div>
            <div>
              <p className="comp-month">{format(prevMonth, 'MMM')}</p>
              <p className="comp-value">{formatCurrency(prev.income)}</p>
            </div>
          </div>
        </Card>

        <Card className="comparison-card">
          <div className="comp-header">
            <span className="comp-label">Expense Change</span>
            <span className={`comp-badge ${expChange <= 0 ? 'badge-up' : 'badge-down'}`}>
              {expChange <= 0 ? <MdTrendingDown size={14} /> : <MdTrendingUp size={14} />}
              {Math.abs(expChange).toFixed(1)}%
            </span>
          </div>
          <div className="comp-values">
            <div>
              <p className="comp-month">{format(now, 'MMM')}</p>
              <p className="comp-value expense-value">{formatCurrency(curr.expenses)}</p>
            </div>
            <div className="comp-arrow">→</div>
            <div>
              <p className="comp-month">{format(prevMonth, 'MMM')}</p>
              <p className="comp-value">{formatCurrency(prev.expenses)}</p>
            </div>
          </div>
        </Card>

        <Card className="comparison-card">
          <div className="comp-header">
            <span className="comp-label">Savings Rate</span>
            <span className="comp-badge badge-up">
              {curr.income > 0 ? ((curr.balance / curr.income) * 100).toFixed(0) : 0}%
            </span>
          </div>
          <div className="comp-values">
            <div>
              <p className="comp-month">Saved</p>
              <p className={`comp-value ${curr.balance >= 0 ? 'income-value' : 'expense-value'}`}>
                {formatCurrency(curr.balance)}
              </p>
            </div>
            <div className="comp-arrow">of</div>
            <div>
              <p className="comp-month">Income</p>
              <p className="comp-value">{formatCurrency(curr.income)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="reports-charts">
        {/* Bar Chart */}
        <Card className="report-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Income vs Expenses (6 Months)</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 13, color: 'var(--text-secondary)' }} />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Line Chart - Balance Trend */}
        <Card className="report-chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Balance Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="balance" name="Balance" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 5 }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Category Breakdown + Daily Spending */}
      <div className="reports-bottom">
        <Card className="category-report-card">
          <div className="chart-header">
            <h3 className="chart-title">Category Breakdown</h3>
            <span className="chart-subtitle">This month</span>
          </div>
          {topCats.length > 0 ? (
            <div className="category-bars">
              {topCats.map(cat => {
                const pct = (cat.amount / topCats[0].amount) * 100
                return (
                  <div key={cat.category} className="cat-bar-item">
                    <div className="cat-bar-label">
                      <span>{cat.name}</span>
                      <span className="cat-bar-amount">{formatCurrency(cat.amount)}</span>
                    </div>
                    <div className="cat-bar-bg">
                      <div className="cat-bar-fill" style={{ width: `${pct}%`, background: cat.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="empty-state">No expense data this month</div>
          )}
        </Card>

        <Card className="daily-report-card">
          <div className="chart-header">
            <h3 className="chart-title">Daily Spending</h3>
            <span className="chart-subtitle">{format(now, 'MMMM yyyy')}</span>
          </div>
          {dailySpending.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={dailySpending} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v) => formatCurrency(v)} labelFormatter={(l) => `Day ${l}`} />
                <Bar dataKey="amount" name="Spent" fill="#6366f1" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No spending data this month</div>
          )}
        </Card>
      </div>
    </div>
  )
}
