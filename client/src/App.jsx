import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import useThemeStore from './store/useThemeStore'
import useAuthStore, { isSessionValid } from './store/useAuthStore'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Budget from './pages/Budget'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Register from './pages/Register'
import Categories from './pages/Categories'

// simple wrapper - redirects to login if not logged in
function ProtectedRoute({ children }) {
  const { isAuthenticated, token, loginTime, logout } = useAuthStore()

  // Check session validity synchronously — no flash, instant redirect
  if (isAuthenticated && !isSessionValid(token, loginTime)) {
    logout()
    return <Navigate to="/login" replace />
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

// don't let logged in users see login/register again
function PublicRoute({ children }) {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { isDark } = useThemeStore()
  const { token, loginTime, logout, isAuthenticated } = useAuthStore()

  // Check session validity on every app load — before any route renders
  useEffect(() => {
    if (isAuthenticated && !isSessionValid(token, loginTime)) {
      logout()
    }
  }, [])

  // apply theme class to body
  useEffect(() => {
    document.body.className = isDark ? '' : 'light-mode'
  }, [isDark])

  const toastStyle = {
    background: isDark ? '#1e293b' : '#fff',
    color: isDark ? '#f1f5f9' : '#0f172a',
    border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    borderRadius: '10px',
    fontSize: '14px',
  }

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: toastStyle,
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="budget" element={<Budget />} />
          <Route path="reports" element={<Reports />} />
          <Route path="categories" element={<Categories />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
