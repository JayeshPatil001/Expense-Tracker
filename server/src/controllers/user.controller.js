import User from '../models/User.model.js'
import Transaction from '../models/Transaction.model.js'
import Budget from '../models/Budget.model.js'
import Category from '../models/Category.model.js'
import { sendSuccess, sendError } from '../utils/response.js'

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
    return sendSuccess(res, { user })
  } catch (error) {
    next(error)
  }
}

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email, currency, dateFormat, avatar, notifications } = req.body

    const user = await User.findById(req.user._id)

    // Check if email is taken by another user
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } })
      if (emailExists) {
        return sendError(res, 'Email already in use', 400)
      }
      user.email = email.toLowerCase()
    }

    if (name) user.name = name
    if (currency) user.currency = currency
    if (dateFormat) user.dateFormat = dateFormat
    if (avatar !== undefined) user.avatar = avatar
    if (notifications) user.notifications = { ...user.notifications, ...notifications }

    await user.save()

    return sendSuccess(res, { user }, 'Profile updated')
  } catch (error) {
    next(error)
  }
}

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body

    const user = await User.findById(req.user._id).select('+password')

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect', 400)
    }

    user.password = newPassword
    await user.save()

    return sendSuccess(res, {}, 'Password changed successfully')
  } catch (error) {
    next(error)
  }
}

// @desc    Get user dashboard summary
// @route   GET /api/users/dashboard
// @access  Private
export const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id

    // Total all-time stats
    const allTimeStats = await Transaction.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ])

    const totalIncome = allTimeStats.find((s) => s._id === 'income')?.total || 0
    const totalExpenses = allTimeStats.find((s) => s._id === 'expense')?.total || 0

    // Transaction count
    const transactionCount = await Transaction.countDocuments({ user: userId })
    const budgetCount = await Budget.countDocuments({ user: userId, isActive: true })
    const categoryCount = await Category.countDocuments({ user: userId, isActive: true })

    return sendSuccess(res, {
      summary: {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        transactionCount,
        budgetCount,
        categoryCount,
      },
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Delete account
// @route   DELETE /api/users/account
// @access  Private
export const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user._id

    // Delete all user data
    await Promise.all([
      Transaction.deleteMany({ user: userId }),
      Budget.deleteMany({ user: userId }),
      Category.deleteMany({ user: userId }),
      User.findByIdAndDelete(userId),
    ])

    return sendSuccess(res, {}, 'Account deleted successfully')
  } catch (error) {
    next(error)
  }
}
