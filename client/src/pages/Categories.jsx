import { useState } from 'react'
import { MdAdd, MdDelete } from 'react-icons/md'
import { useForm } from 'react-hook-form'
import useTransactionStore, { getId } from '../store/useTransactionStore'
import { categoryService } from '../services/categoryService'
import { useCategories } from '../hooks/useApiData'
import CategoryIcon, { getCategoryIcon } from '../components/UI/CategoryIcon'
import Card from '../components/UI/Card'
import Modal from '../components/UI/Modal'
import Button from '../components/UI/Button'
import Badge from '../components/UI/Badge'
import { formatCurrency } from '../utils/formatters'
import toast from 'react-hot-toast'
import './Categories.css'

const COLORS = ['#ef4444','#f97316','#f59e0b','#84cc16','#10b981','#06b6d4','#3b82f6','#6366f1','#8b5cf6','#ec4899','#94a3b8']

function CategoryForm({ onClose, onSuccess }) {
  const { categories } = useTransactionStore()
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { name: '', type: 'expense' }
  })

  const type = watch('type')

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await categoryService.createCategory({ ...data, color: selectedColor })
      toast.success('Category created!')
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create category')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="cat-form">
      <div className="form-group">
        <label className="form-label">Category Name *</label>
        <input
          type="text"
          className={`form-input ${errors.name ? 'input-error' : ''}`}
          placeholder="e.g. Gym & Fitness"
          {...register('name', { required: 'Name is required', maxLength: { value: 50, message: 'Max 50 characters' } })}
        />
        {errors.name && <span className="form-error">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Type</label>
        <div className="type-toggle">
          <label className="type-radio">
            <input type="radio" value="expense" {...register('type')} />
            <span>Expense</span>
          </label>
          <label className="type-radio">
            <input type="radio" value="income" {...register('type')} />
            <span>Income</span>
          </label>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Color</label>
        <div className="color-grid">
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              className={`color-btn ${selectedColor === color ? 'color-selected' : ''}`}
              style={{ background: color }}
              onClick={() => setSelectedColor(color)}
            />
          ))}
        </div>
      </div>

      <div className="cat-preview">
        <div className="preview-icon" style={{ background: `${selectedColor}20`, color: selectedColor }}>
          <MdAdd size={22} />
        </div>
        <span className="preview-label">{type} category</span>
      </div>

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Category'}
        </Button>
      </div>
    </form>
  )
}

export default function Categories() {
  const [showModal, setShowModal] = useState(false)
  const [deleteCat, setDeleteCat] = useState(null)
  const [activeTab, setActiveTab] = useState('expense')

  const { categories, getCategoryBreakdown } = useTransactionStore()
  const { loading, refetch: refetchCategories } = useCategories()
  const breakdown = getCategoryBreakdown()

  const filtered    = categories.filter((c) => c.type === activeTab)
  const defaultCats = filtered.filter((c) => c.isDefault === true)
  const customCats  = filtered.filter((c) => !c.isDefault)

  const handleDelete = async () => {
    try {
      await categoryService.deleteCategory(getId(deleteCat))
      await refetchCategories()
      toast.success('Category deleted')
      setDeleteCat(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete category')
    }
  }

  const getCatSpend = (cat) => {
    const id = getId(cat)
    return breakdown.find((b) => b.category === id || b.category === cat.name)?.amount || 0
  }

  return (
    <div className="categories-page">
      <div className="cat-header">
        <div>
          <h2 className="section-title">Categories</h2>
          <p className="section-sub">Manage your transaction categories</p>
        </div>
        <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowModal(true)}>
          Add Category
        </Button>
      </div>

      {/* Tabs */}
      <div className="cat-tabs">
        <button
          className={`cat-tab ${activeTab === 'expense' ? 'cat-tab-active' : ''}`}
          onClick={() => setActiveTab('expense')}
        >
          Expense ({categories.filter((c) => c.type === 'expense').length})
        </button>
        <button
          className={`cat-tab ${activeTab === 'income' ? 'cat-tab-active' : ''}`}
          onClick={() => setActiveTab('income')}
        >
          Income ({categories.filter((c) => c.type === 'income').length})
        </button>
      </div>

      {/* Default Categories */}
      {defaultCats.length > 0 && (
        <div>
          <h3 className="cat-section-title">Default Categories</h3>
          <div className="cat-grid">
            {defaultCats.map((cat) => {
              const spend = getCatSpend(cat)
              return (
                <Card key={getId(cat)} className="cat-card">
                  <div className="cat-card-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
                    <CategoryIcon catId={getId(cat)} size={20} />
                  </div>
                  <div className="cat-card-info">
                    <p className="cat-card-name">{cat.name}</p>
                    {spend > 0 && (
                      <p className="cat-card-spend">{formatCurrency(spend)} this month</p>
                    )}
                  </div>
                  <Badge color={cat.color}>{cat.type}</Badge>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Custom Categories */}
      {customCats.length > 0 && (
        <div>
          <h3 className="cat-section-title">Custom Categories</h3>
          <div className="cat-grid">
            {customCats.map((cat) => {
              const spend = getCatSpend(cat)
              return (
                <Card key={getId(cat)} className="cat-card">
                  <div className="cat-card-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
                    <MdAdd size={20} />
                  </div>
                  <div className="cat-card-info">
                    <p className="cat-card-name">{cat.name}</p>
                    {spend > 0 && (
                      <p className="cat-card-spend">{formatCurrency(spend)} this month</p>
                    )}
                  </div>
                  <div className="cat-card-actions">
                    <button className="action-btn delete-btn" onClick={() => setDeleteCat(cat)}>
                      <MdDelete size={15} />
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <Card className="budget-empty">
          <div className="empty-icon-wrap">
            <MdAdd size={40} style={{ color: 'var(--text-muted)' }} />
          </div>
          <h3>No {activeTab} categories</h3>
          <p>Add a custom category to get started</p>
          <Button variant="primary" icon={<MdAdd size={18} />} onClick={() => setShowModal(true)}>
            Add Category
          </Button>
        </Card>
      )}

      {/* Modals */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Category">
        <CategoryForm onClose={() => setShowModal(false)} onSuccess={refetchCategories} />
      </Modal>

      <Modal isOpen={!!deleteCat} onClose={() => setDeleteCat(null)} title="Delete Category" size="sm">
        <div className="confirm-delete">
          <div className="confirm-icon-wrap" style={{ color: deleteCat?.color }}>
            <CategoryIcon catId={getId(deleteCat)} size={36} />
          </div>
          <p>Delete <strong>"{deleteCat?.name}"</strong>?</p>
          <p className="confirm-sub">Existing transactions will keep this category label.</p>
          <div className="confirm-actions">
            <Button variant="secondary" onClick={() => setDeleteCat(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
