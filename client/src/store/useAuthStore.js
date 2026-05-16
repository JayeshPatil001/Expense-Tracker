import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000 // 24 hours in milliseconds

// Decode JWT payload without any external library (JWT is just base64)
export const getTokenExpiry = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp * 1000 // convert seconds to milliseconds
  } catch {
    return null
  }
}

// Returns true if the session is still valid
export const isSessionValid = (token, loginTime) => {
  if (!token || !loginTime) return false

  // Check 1: frontend 24h session window
  const sessionExpired = Date.now() - loginTime > SESSION_DURATION_MS
  if (sessionExpired) return false

  // Check 2: JWT token expiry
  const tokenExpiry = getTokenExpiry(token)
  if (tokenExpiry && Date.now() > tokenExpiry) return false

  return true
}

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loginTime: null, // timestamp when user logged in

      login: (user, token) => set({
        user,
        token,
        isAuthenticated: true,
        loginTime: Date.now(),
      }),

      logout: () => set({
        user: null,
        token: null,
        isAuthenticated: false,
        loginTime: null,
      }),

      updateUser: (user) => set({ user }),
    }),
    { name: 'auth-storage' }
  )
)

export default useAuthStore
