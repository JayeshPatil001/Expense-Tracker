import api from '../utils/api'

export const authService = {
  // Register new user
  register: async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password })
    return response.data // Returns { success, message, token, user }
  },

  // Login user
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data // Returns { success, message, token, user }
  },

  // Get current user
  getMe: async () => {
    const response = await api.get('/auth/me')
    return response.data // Returns { success, message, user }
  },

  // Logout user
  logout: async () => {
    const response = await api.post('/auth/logout')
    return response.data // Returns { success, message }
  },
}
