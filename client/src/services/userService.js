import api from '../utils/api'

export const userService = {
  // Get user profile
  getProfile: async () => {
    const response = await api.get('/users/profile')
    return response.data
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData)
    return response.data
  },

  // Change password
  changePassword: async (currentPassword, newPassword, confirmPassword) => {
    const response = await api.put('/users/change-password', {
      currentPassword,
      newPassword,
      confirmPassword,
    })
    return response.data
  },

  // Get dashboard summary
  getDashboardSummary: async () => {
    const response = await api.get('/users/dashboard')
    return response.data
  },

  // Delete account
  deleteAccount: async () => {
    const response = await api.delete('/users/account')
    return response.data
  },
}
