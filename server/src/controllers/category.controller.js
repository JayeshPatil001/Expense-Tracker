import Category from '../models/Category.model.js'
import { sendSuccess, sendError } from '../utils/response.js'

// @desc    Get all categories for user
// @route   GET /api/categories
// @access  Private
export const getCategories = async (req, res, next) => {
  try {
    const { type } = req.query
    const query = { user: req.user._id, isActive: true }
    if (type) query.type = type

    const categories = await Category.find(query).sort({ isDefault: -1, name: 1 }).lean()

    return sendSuccess(res, { categories })
  } catch (error) {
    next(error)
  }
}

// @desc    Create custom category
// @route   POST /api/categories
// @access  Private
export const createCategory = async (req, res, next) => {
  try {
    const { name, icon, color, type } = req.body

    // Check for duplicate
    const existing = await Category.findOne({
      user: req.user._id,
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      type,
    })

    if (existing) {
      return sendError(res, 'Category with this name already exists', 400)
    }

    const category = await Category.create({
      user: req.user._id,
      name,
      icon: icon || '📦',
      color: color || '#94a3b8',
      type,
      isDefault: false,
    })

    return sendSuccess(res, { category }, 'Category created', 201)
  } catch (error) {
    next(error)
  }
}

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private
export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!category) {
      return sendError(res, 'Category not found', 404)
    }

    if (category.isDefault) {
      return sendError(res, 'Default categories cannot be modified', 400)
    }

    const { name, icon, color } = req.body
    if (name) category.name = name
    if (icon) category.icon = icon
    if (color) category.color = color

    await category.save()

    return sendSuccess(res, { category }, 'Category updated')
  } catch (error) {
    next(error)
  }
}

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      user: req.user._id,
    })

    if (!category) {
      return sendError(res, 'Category not found', 404)
    }

    if (category.isDefault) {
      return sendError(res, 'Default categories cannot be deleted', 400)
    }

    await category.deleteOne()

    return sendSuccess(res, {}, 'Category deleted')
  } catch (error) {
    next(error)
  }
}
