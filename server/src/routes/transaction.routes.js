import { Router } from 'express'
import { body } from 'express-validator'
import {
  getTransactions, getTransaction, createTransaction,
  updateTransaction, deleteTransaction,
  getStats, getCategoryBreakdown, getTrends, exportTransactions,
} from '../controllers/transaction.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'

const router = Router()

router.use(protect)

const transactionValidation = [
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('description')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ max: 200 }).withMessage('Description too long'),
  body('date')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601().withMessage('Invalid date format'),
]

// Special routes (must be before /:id)
router.get('/stats',     getStats)
router.get('/breakdown', getCategoryBreakdown)
router.get('/trends',    getTrends)
router.get('/export',    exportTransactions)

// CRUD routes
router.get('/',     getTransactions)
router.post('/',    transactionValidation, validate, createTransaction)
router.get('/:id',  getTransaction)
router.put('/:id',  transactionValidation, validate, updateTransaction)
router.delete('/:id', deleteTransaction)

export default router
