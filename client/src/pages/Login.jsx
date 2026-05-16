import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import useAuthStore from '../store/useAuthStore'
import { authService } from '../services/authService'
import toast from 'react-hot-toast'
import Logo from '../components/UI/Logo'
import './Auth.css'

export default function Login() {
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login }  = useAuthStore()
  const navigate   = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm()

  async function onSubmit(data) {
    setLoading(true)
    try {
      const res = await authService.login(data.email, data.password)
      // Backend returns { success, message, token, user }
      login(res.user, res.token)
      toast.success(`Welcome back, ${res.user.name}!`)
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-blob auth-blob-1" />
        <div className="auth-blob auth-blob-2" />
      </div>

      <div className="auth-container animate-fade-in">
        <div className="auth-logo">
          <Logo size="xl" showText={false} className="auth-logo-img" />
          <h1 className="auth-logo-text">ExpenseIQ</h1>
          <p className="auth-logo-sub">Smart Expense Tracking</p>
        </div>

        <div className="auth-card">
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label className="form-label">
                <MdEmail size={16} /> Email
              </label>
              <input
                type="email"
                className={`form-input ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                })}
              />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                <MdLock size={16} /> Password
              </label>
              <div className="input-wrapper">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className={`form-input input-with-suffix ${errors.password ? 'input-error' : ''}`}
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
                />
                <button type="button" className="input-suffix-btn" onClick={() => setShowPwd(!showPwd)} aria-label="Toggle password">
                  {showPwd ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner" /> : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer">
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
