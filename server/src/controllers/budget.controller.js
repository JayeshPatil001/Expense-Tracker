import Budget from '../models/Budget.model.js'
import Transaction from '../models/Transaction.model.js'
import { sendSuccess, sendError } from '../utils/response.js'
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear } from 'date-fns'

const getPeriodRange = (period) => {
  const now = new Date()
  switch (period) {
    case 'weekly':
      return { start: startOfWeek(now), end: endOfWeek(now) }
    case 'yearly':
      return { start: startOfYear(now), end: endOfYear(now) }
    default: // monthly
      return { start: startOfMonth(now), end: endOfMonth(now) }
  }
}

// @desc    Get all budgets with spending status
// @route   GET /api/budgets
// @access  Private
export const getBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ user: req.user._id, isActive: true }).lean()

    // Calculate spending for each budget
    const budgetsWithStatus = await Promise.all(
      budgets.map(async (budget) => {
        const { start, end } = getPeriodRange(budget.period)

        const result = await Transaction.aggregate([
          {
            $match: {
              user: req.user._id,
              type: 'expense',
              category: budget.category,
              date: { $gte: start, $lte: end },
            },
          },
          { $group: { _id: null, spent: { $sum: '$amount' } } },
        ])

        const spent = result[0]?.spent || 0
        const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0

        return {
          ...budget,
          spent,
          percentage: Math.min(percentage, 100),
          isOver: spent > budget.amount,
          remaining: budget.amount - spent,
        }
      })
    )

    return sendSuccess(res, { budgets: budgetsWithStatus })
  } catch (error) {
    next(error)
  }
}

// @desc    Create budget
// @route   POST /api/budgets
// @access  Private
export const createBudget = async (req, res, next) => {
  try {
    const { category, amount, period, alertThreshold } = req.body

    // Check if budget already exists for this category + period
    const existing = await Budget.findOne({
      user: req.user._id,
      category,
      period: period || 'monthly',
    })

    if (existing) {
      return sendError(res, `Budget for this category already exists for ${period || 'monthly'} period`, 400)
    }

    const budget = await Budget.create({
      user: req.user._id,
      category,
      amount: parseFloat(amount),
      period: period || 'monthly',
      alertThreshold: alertThreshold || 80,
    })

    return sendSuccess(res, { budget }, 'Budget created', 201)
  } catch (error) {
    next(error)
  }
}

// @desc    Update budget
// @route   PUT /api/budgets/:id
// @access  Private
export const updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!budget) {
      return sendError(res, 'Budget not found', 404)
    }

    const { amount, period, alertThreshold, isActive } = req.body

    if (amount) budget.amount = parseFloat(amount)
    if (period) budget.period = period
    if (alertThreshold) budget.alertThreshold = alertThreshold
    if (isActive !== undefined) budget.isActive = isActive

    await budget.save()

    return sendSuccess(res, { budget }, 'Budget updated')
  } catch (error) {
    next(error)
  }
}

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
export const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!budget) {
      return sendError(res, 'Budget not found', 404)
    }

    return sendSuccess(res, {}, 'Budget deleted')
  } catch (error) {
    next(error)
  }
}

// @desc    Get budget summary (total budget vs total spent)
// @route   GET /api/budgets/summary
// @access  Private
export const getBudgetSummary = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ user: req.user._id, isActive: true }).lean()
    const { start, end } = getPeriodRange('monthly')

    const spending = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ])

    const spendingMap = {}
    spending.forEach((s) => { spendingMap[s._id] = s.spent })

    const totalBudget = budgets.reduce((s, b) => s + b.amount, 0)
    const totalSpent = budgets.reduce((s, b) => s + (spendingMap[b.category] || 0), 0)
    const overBudgetCount = budgets.filter((b) => (spendingMap[b.category] || 0) > b.amount).length

    return sendSuccess(res, {
      summary: {
        totalBudget,
        totalSpent,
        remaining: totalBudget - totalSpent,
        overBudgetCount,
        budgetCount: budgets.length,
      },
    })
  } catch (error) {
    next(error)
  }
}
