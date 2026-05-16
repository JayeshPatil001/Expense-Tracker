import Transaction from '../models/Transaction.model.js'
import { sendSuccess, sendError } from '../utils/response.js'
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns'

// @desc    Get all transactions (with filters, search, pagination)
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res, next) => {
  try {
    const {
      type, category, search,
      dateFrom, dateTo,
      sortBy = 'date', sortOrder = 'desc',
      page = 1, limit = 50,
    } = req.query

    const query = { user: req.user._id }

    if (type && type !== 'all') query.type = type
    if (category && category !== 'all') query.category = category

    if (dateFrom || dateTo) {
      query.date = {}
      if (dateFrom) query.date.$gte = new Date(dateFrom)
      if (dateTo) {
        const to = new Date(dateTo)
        to.setHours(23, 59, 59, 999)
        query.date.$lte = to
      }
    }

    if (search) {
      query.$or = [
        { description: { $regex: search, $options: 'i' } },
        { note: { $regex: search, $options: 'i' } },
      ]
    }

    const sortMap = { date: 'date', amount: 'amount', description: 'description' }
    const sortField = sortMap[sortBy] || 'date'
    const sort = { [sortField]: sortOrder === 'asc' ? 1 : -1 }

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const total = await Transaction.countDocuments(query)

    const transactions = await Transaction.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean()

    return sendSuccess(res, {
      transactions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
export const getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!transaction) {
      return sendError(res, 'Transaction not found', 404)
    }

    return sendSuccess(res, { transaction })
  } catch (error) {
    next(error)
  }
}

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = async (req, res, next) => {
  try {
    const { type, amount, category, description, date, note, tags } = req.body

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      amount: parseFloat(amount),
      category,
      description: description || '',
      date: date ? new Date(date) : new Date(),
      note: note || '',
      tags: tags || [],
      currency: req.user.currency || 'USD',
    })

    return sendSuccess(res, { transaction }, 'Transaction created', 201)
  } catch (error) {
    next(error)
  }
}

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!transaction) {
      return sendError(res, 'Transaction not found', 404)
    }

    const { type, amount, category, description, date, note, tags } = req.body

    if (type) transaction.type = type
    if (amount) transaction.amount = parseFloat(amount)
    if (category) transaction.category = category
    if (description !== undefined) transaction.description = description
    if (date) transaction.date = new Date(date)
    if (note !== undefined) transaction.note = note
    if (tags) transaction.tags = tags

    await transaction.save()

    return sendSuccess(res, { transaction }, 'Transaction updated')
  } catch (error) {
    next(error)
  }
}

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!transaction) {
      return sendError(res, 'Transaction not found', 404)
    }

    return sendSuccess(res, {}, 'Transaction deleted')
  } catch (error) {
    next(error)
  }
}

// @desc    Get transaction stats (monthly summary)
// @route   GET /api/transactions/stats
// @access  Private
export const getStats = async (req, res, next) => {
  try {
    const { month, year } = req.query
    const now = new Date()
    const targetDate = new Date(
      parseInt(year) || now.getFullYear(),
      parseInt(month) - 1 || now.getMonth(),
      1
    )

    const start = startOfMonth(targetDate)
    const end = endOfMonth(targetDate)

    const stats = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: start, $lte: end } } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ])

    const income      = stats.find(s => s._id === 'income')?.total  || 0
    const expenses    = stats.find(s => s._id === 'expense')?.total || 0
    const incomeCount = stats.find(s => s._id === 'income')?.count  || 0
    const expenseCount= stats.find(s => s._id === 'expense')?.count || 0

    return sendSuccess(res, {
      stats: {
        income, expenses,
        balance: income - expenses,
        count: incomeCount + expenseCount,
        incomeCount, expenseCount,
        month: format(targetDate, 'MMMM yyyy'),
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get category breakdown for a month
// @route   GET /api/transactions/breakdown
// @access  Private
export const getCategoryBreakdown = async (req, res, next) => {
  try {
    const { month, year } = req.query
    const now = new Date()
    const targetDate = new Date(
      parseInt(year) || now.getFullYear(),
      parseInt(month) - 1 || now.getMonth(),
      1
    )

    const start = startOfMonth(targetDate)
    const end = endOfMonth(targetDate)

    const breakdown = await Transaction.aggregate([
      { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { amount: -1 } },
    ])

    return sendSuccess(res, { breakdown })
  } catch (error) {
    next(error)
  }
}

// @desc    Get last 6 months trend data
// @route   GET /api/transactions/trends
// @access  Private
export const getTrends = async (req, res, next) => {
  try {
    const now = new Date()
    const sixMonthsAgo = subMonths(startOfMonth(now), 5)

    const trends = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ])

    const monthsMap = {}
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(now, i)
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`
      monthsMap[key] = { month: format(d, 'MMM'), year: d.getFullYear(), income: 0, expenses: 0, balance: 0 }
    }

    trends.forEach(t => {
      const key = `${t._id.year}-${t._id.month}`
      if (monthsMap[key]) {
        if (t._id.type === 'income') monthsMap[key].income = t.total
        else monthsMap[key].expenses = t.total
      }
    })

    const result = Object.values(monthsMap).map(m => ({ ...m, balance: m.income - m.expenses }))

    return sendSuccess(res, { trends: result })
  } catch (error) {
    next(error)
  }
}

// @desc    Export transactions as CSV
// @route   GET /api/transactions/export
// @access  Private
export const exportTransactions = async (req, res, next) => {
  try {
    const { dateFrom, dateTo, type } = req.query
    const query = { user: req.user._id }

    if (type && type !== 'all') query.type = type
    if (dateFrom || dateTo) {
      query.date = {}
      if (dateFrom) query.date.$gte = new Date(dateFrom)
      if (dateTo) query.date.$lte = new Date(dateTo)
    }

    const transactions = await Transaction.find(query)
      .sort({ date: -1 })
      .lean()

    const headers = ['Date', 'Type', 'Description', 'Amount', 'Note']
    const rows = transactions.map(t => [
      format(new Date(t.date), 'yyyy-MM-dd'),
      t.type,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.amount,
      `"${(t.note || '').replace(/"/g, '""')}"`,
    ])

    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv')
    res.send(csv)
  } catch (error) {
    next(error)
  }
}
