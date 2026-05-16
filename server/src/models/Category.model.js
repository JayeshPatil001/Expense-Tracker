import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    icon: {
      type: String,
      required: [true, 'Icon is required'],
      default: '📦',
    },
    color: {
      type: String,
      required: [true, 'Color is required'],
      default: '#94a3b8',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color'],
    },
    type: {
      type: String,
      required: [true, 'Category type is required'],
      enum: ['income', 'expense'],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// Unique category name per user per type
categorySchema.index({ user: 1, name: 1, type: 1 }, { unique: true })

const Category = mongoose.model('Category', categorySchema)
export default Category
