import mongoose from 'mongoose'

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required'],
      enum: ['income', 'expense'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    description: {
      type: String,
      required: false,
      trim: true,
      maxlength: [200, 'Description cannot exceed 200 characters'],
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note cannot exceed 500 characters'],
      default: '',
    },
    tags: [{
      type: String,
      trim: true,
    }],
    currency: {
      type: String,
      default: 'USD',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// Indexes for common queries
transactionSchema.index({ user: 1, date: -1 })
transactionSchema.index({ user: 1, type: 1 })
transactionSchema.index({ user: 1, category: 1 })
transactionSchema.index({ user: 1, date: -1, type: 1 })

// Virtual for formatted date
transactionSchema.virtual('dateFormatted').get(function () {
  return this.date.toISOString().split('T')[0]
})

const Transaction = mongoose.model('Transaction', transactionSchema)
export default Transaction
