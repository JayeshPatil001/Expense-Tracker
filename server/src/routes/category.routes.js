import { Router } from 'express'
import { body } from 'express-validator'
import { getCategories, createCategory, updateCategory, deleteCategory,} from '../controllers/category.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'

const router = Router()

router.use(protect)

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 50 }).withMessage('Name too long'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Invalid hex color'),
]

router.get('/', getCategories)
router.post('/', categoryValidation, validate, createCategory)
router.put('/:id', validate, updateCategory)
router.delete('/:id', deleteCategory)

export default router
