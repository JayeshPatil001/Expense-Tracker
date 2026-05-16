import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { MdEmail, MdLock, MdPerson, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import useAuthStore from '../store/useAuthStore'
import { authService } from '../services/authService'
import toast from 'react-hot-toast'
import Logo from '../components/UI/Logo'
import './Auth.css'

export default function Register() {
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login }  = useAuthStore()
  const navigate   = useNavigate()

  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const pwd = watch('password')

  async function onSubmit(data) {
    setLoading(true)
    try {
      const res = await authService.register(data.name, data.email, data.password)
      // Backend returns { success, message, token, user }
      login(res.user, res.token)
      toast.success(`Welcome, ${res.user.name}!`)
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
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
          <h2 className="auth-title">Create account</h2>
          <p className="auth-subtitle">Start tracking your expenses today</p>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label className="form-label"><MdPerson size={16} /> Full Name</label>
              <input
                type="text"
                className={`form-input ${errors.name ? 'input-error' : ''}`}
                placeholder="Jayesh Patel"
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
              />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label"><MdEmail size={16} /> Email</label>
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
              <label className="form-label"><MdLock size={16} /> Password</label>
              <div className="input-wrapper">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className={`form-input input-with-suffix ${errors.password ? 'input-error' : ''}`}
                  placeholder="Min 6 characters"
                  {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
                />
                <button type="button" className="input-suffix-btn" onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label"><MdLock size={16} /> Confirm Password</label>
              <input
                type="password"
                className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
                placeholder="Repeat password"
                {...register('confirmPassword', {
                  required: 'Please confirm password',
                  validate: v => v === pwd || 'Passwords do not match'
                })}
              />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword.message}</span>}
            </div>

            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner" /> : 'Create Account'}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
