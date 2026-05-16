import User from '../models/User.model.js'
import Category from '../models/Category.model.js'
import { generateToken } from '../utils/jwt.js'
import { DEFAULT_CATEGORIES } from '../utils/defaultCategories.js'
import { sendSuccess, sendError } from '../utils/response.js'

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return sendError(res, 'Email already registered', 400)
    }

    // Create user
    const user = await User.create({ name, email, password })

    // Create default categories for the new user
    const categoriesWithUser = DEFAULT_CATEGORIES.map((cat) => ({
      ...cat,
      user: user._id,
    }))
    await Category.insertMany(categoriesWithUser)

    // Generate token
    const token = generateToken(user._id)

    return sendSuccess(
      res,
      { token, user: user.toJSON() },
      'Account created successfully',
      201
    )
  } catch (error) {
    next(error)
  }
}

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body

    // Find user with password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
    if (!user) {
      return sendError(res, 'Invalid email or password', 401)
    }

    // Check password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 401)
    }

    if (!user.isActive) {
      return sendError(res, 'Account is deactivated', 401)
    }

    // Generate token
    const token = generateToken(user._id)

    return sendSuccess(res, { token, user: user.toJSON() }, 'Login successful')
  } catch (error) {
    next(error)
  }
}

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
    return sendSuccess(res, { user })
  } catch (error) {
    next(error)
  }
}

// @desc    Logout (client-side token removal, but we can blacklist if needed)
// @route   POST /api/auth/logout
// @access  Private
export const logout = async (req, res) => {
  return sendSuccess(res, {}, 'Logged out successfully')
}
