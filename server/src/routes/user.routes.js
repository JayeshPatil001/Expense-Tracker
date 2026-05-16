import { Router } from 'express'
import { body } from 'express-validator'
import {
  getProfile, updateProfile, changePassword,
  getDashboardSummary, deleteAccount,
} from '../controllers/user.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'

const router = Router()

router.use(protect)

const profileValidation = [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
  body('currency').optional().isIn(['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR', 'CNY', 'BRL', 'MXN']).withMessage('Invalid currency'),
]

const passwordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.newPassword) throw new Error('Passwords do not match')
    return true
  }),
]

router.get('/profile', getProfile)
router.put('/profile', profileValidation, validate, updateProfile)
router.put('/change-password', passwordValidation, validate, changePassword)
router.get('/dashboard', getDashboardSummary)
router.delete('/account', deleteAccount)

export default router
