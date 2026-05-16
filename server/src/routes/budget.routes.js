import { Router } from 'express'
import { body } from 'express-validator'
import {
  getBudgets, createBudget, updateBudget,
  deleteBudget, getBudgetSummary,
} from '../controllers/budget.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'

const router = Router()

router.use(protect)

const budgetValidation = [
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be at least $1'),
  body('period').optional().isIn(['weekly', 'monthly', 'yearly']).withMessage('Invalid period'),
]

router.get('/summary', getBudgetSummary)
router.get('/', getBudgets)
router.post('/', budgetValidation, validate, createBudget)
router.put('/:id', validate, updateBudget)
router.delete('/:id', deleteBudget)

export default router
