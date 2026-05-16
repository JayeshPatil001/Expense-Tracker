import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { MdAttachMoney, MdCalendarToday, MdDescription, MdCategory, MdNote } from 'react-icons/md'
import useTransactionStore, { getId } from '../../store/useTransactionStore'
import { transactionService } from '../../services/transactionService'
import Button from '../UI/Button'
import toast from 'react-hot-toast'
import './TransactionForm.css'

export default function TransactionForm({ transaction, onClose }) {
  const { categories } = useTransactionStore()
  const [loading, setLoading] = useState(false)
  const isEdit = !!transaction

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      type: transaction?.type || 'expense',
      amount: transaction?.amount || '',
      category: transaction?.category || '',
      description: transaction?.description || '',
      date: transaction?.date ? new Date(transaction.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      note: transaction?.note || '',
    }
  })

  const type = watch('type')
  const filteredCategories = categories.filter((c) => c.type === type)

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      // Ensure date is in ISO format (YYYY-MM-DD) for the backend
      const dateValue = data.date
        ? new Date(data.date).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0]

      const payload = {
        ...data,
        amount: parseFloat(data.amount),
        date: dateValue,
        description: data.description || '',
      }
      
      if (isEdit) {
        await transactionService.updateTransaction(getId(transaction), payload)
        toast.success('Transaction updated!')
      } else {
        await transactionService.createTransaction(payload)
        toast.success('Transaction added!')
      }
      onClose()
    } catch (err) {
      // Show specific validation errors from backend
      const errData = err.response?.data
      if (errData?.errors && Array.isArray(errData.errors)) {
        errData.errors.forEach(e => toast.error(`${e.field}: ${e.message}`))
      } else {
        toast.error(errData?.message || 'Failed to save transaction')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="tx-form">
      {/* Type Toggle */}
      <div className="type-toggle">
        <button
          type="button"
          className={`type-btn ${type === 'expense' ? 'type-btn-expense active' : ''}`}
          onClick={() => { setValue('type', 'expense'); setValue('category', '') }}
        >
          Expense
        </button>
        <button
          type="button"
          className={`type-btn ${type === 'income' ? 'type-btn-income active' : ''}`}
          onClick={() => { setValue('type', 'income'); setValue('category', '') }}
        >
          Income
        </button>
      </div>

      <div className="form-grid">
        {/* Amount */}
        <div className="form-group">
          <label className="form-label">
            <MdAttachMoney size={16} /> Amount *
          </label>
          <div className="input-wrapper">
            <span className="input-prefix">$</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              className={`form-input input-with-prefix ${errors.amount ? 'input-error' : ''}`}
              placeholder="0.00"
              {...register('amount', { required: 'Amount is required', min: { value: 0.01, message: 'Must be greater than 0' } })}
            />
          </div>
          {errors.amount && <span className="form-error">{errors.amount.message}</span>}
        </div>

        {/* Date */}
        <div className="form-group">
          <label className="form-label">
            <MdCalendarToday size={16} /> Date *
          </label>
          <input
            type="date"
            className={`form-input ${errors.date ? 'input-error' : ''}`}
            {...register('date', { required: 'Date is required' })}
          />
          {errors.date && <span className="form-error">{errors.date.message}</span>}
        </div>

        {/* Category */}
        <div className="form-group form-group-full">
          <label className="form-label">
            <MdCategory size={16} /> Category *
          </label>
          <select
            className={`form-input ${errors.category ? 'input-error' : ''}`}
            {...register('category', { required: 'Category is required' })}
          >
            <option value="">Select a category</option>
            {filteredCategories.map((cat) => (
              <option key={getId(cat)} value={getId(cat)}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category.message}</span>}
        </div>

        {/* Description */}
        <div className="form-group form-group-full">
          <label className="form-label">
            <MdDescription size={16} /> Description <span className="label-optional">(optional)</span>
          </label>
          <input
            type="text"
            className={`form-input ${errors.description ? 'input-error' : ''}`}
            placeholder="What was this for?"
            {...register('description')}
          />
          {errors.description && <span className="form-error">{errors.description.message}</span>}
        </div>

        {/* Note */}
        <div className="form-group form-group-full">
          <label className="form-label">
            <MdNote size={16} /> Note (optional)
          </label>
          <textarea
            className="form-input form-textarea"
            placeholder="Add any additional notes..."
            rows={2}
            {...register('note')}
          />
        </div>
      </div>

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Saving...' : isEdit ? 'Update Transaction' : 'Add Transaction'}
        </Button>
      </div>
    </form>
  )
}
