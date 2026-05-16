import api from '../utils/api'

export const categoryService = {
  // Get all categories
  getCategories: async (type = null) => {
    const params = type ? `?type=${type}` : ''
    const response = await api.get(`/categories${params}`)
    return response.data
  },

  // Create category
  createCategory: async (categoryData) => {
    const response = await api.post('/categories', categoryData)
    return response.data
  },

  // Update category
  updateCategory: async (id, categoryData) => {
    const response = await api.put(`/categories/${id}`, categoryData)
    return response.data
  },

  // Delete category
  deleteCategory: async (id) => {
    const response = await api.delete(`/categories/${id}`)
    return response.data
  },
}
