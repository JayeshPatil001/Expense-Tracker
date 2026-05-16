import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { MdPerson, MdLock, MdPalette, MdLanguage, MdNotifications, MdSave, MdLightMode, MdDarkMode } from 'react-icons/md'
import useAuthStore from '../store/useAuthStore'
import useThemeStore from '../store/useThemeStore'
import { userService } from '../services/userService'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import toast from 'react-hot-toast'
import './Settings.css'

const CURRENCIES   = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR', 'CNY', 'BRL', 'MXN']
const DATE_FORMATS = ['MM/dd/yyyy', 'dd/MM/yyyy', 'yyyy-MM-dd', 'MMMM d, yyyy']

export default function Settings() {
  const { user, updateUser }   = useAuthStore()
  const { isDark, toggleTheme } = useThemeStore()
  const [section, setSection]  = useState('profile')
  const [saving,  setSaving]   = useState(false)

  const { register: regProfile, handleSubmit: submitProfile, formState: { errors: pErr } } = useForm({
    defaultValues: {
      name:       user?.name       || '',
      email:      user?.email      || '',
      currency:   user?.currency   || 'USD',
      dateFormat: user?.dateFormat || 'MM/dd/yyyy',
    }
  })

  const { register: regPass, handleSubmit: submitPass, watch: watchPass, reset: resetPass, formState: { errors: passErr } } = useForm()
  const newPwd = watchPass('newPassword')

  async function saveProfile(data) {
    setSaving(true)
    try {
      const res = await userService.updateProfile(data)
      updateUser(res.user)
      toast.success('Profile saved!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  async function changePassword(data) {
    setSaving(true)
    try {
      await userService.changePassword(data.currentPassword, data.newPassword, data.confirmPassword)
      toast.success('Password updated!')
      resetPass()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password')
    } finally {
      setSaving(false)
    }
  }

  const navItems = [
    { id: 'profile',       icon: MdPerson,        label: 'Profile' },
    { id: 'security',      icon: MdLock,          label: 'Security' },
    { id: 'appearance',    icon: MdPalette,       label: 'Appearance' },
    { id: 'notifications', icon: MdNotifications, label: 'Notifications' },
  ]

  return (
    <div className="settings-page">
      <div className="settings-layout">
        {/* Sidebar */}
        <Card className="settings-nav">
          <h3 className="settings-nav-title">Settings</h3>
          {navItems.map(({ id, icon: Icon, label }) => (
            <button key={id} className={`settings-nav-item ${section === id ? 'settings-nav-active' : ''}`} onClick={() => setSection(id)}>
              <Icon size={18} />{label}
            </button>
          ))}
        </Card>

        {/* Content */}
        <div className="settings-content">
          {/* Profile */}
          {section === 'profile' && (
            <Card className="settings-card animate-fade-in">
              <div className="settings-card-header">
                <MdPerson size={20} />
                <h3>Profile Settings</h3>
              </div>

              <div className="avatar-section">
                <div className="settings-avatar">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="avatar-name">{user?.name}</p>
                  <p className="avatar-email">{user?.email}</p>
                </div>
              </div>

              <form onSubmit={submitProfile(saveProfile)} className="settings-form">
                <div className="settings-form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className={`form-input ${pErr.name ? 'input-error' : ''}`}
                      {...regProfile('name', { required: 'Name is required' })} />
                    {pErr.name && <span className="form-error">{pErr.name.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input type="email" className={`form-input ${pErr.email ? 'input-error' : ''}`}
                      {...regProfile('email', { required: 'Email is required' })} />
                    {pErr.email && <span className="form-error">{pErr.email.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <select className="form-input" {...regProfile('currency')}>
                      {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date Format</label>
                    <select className="form-input" {...regProfile('dateFormat')}>
                      {DATE_FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                </div>
                <Button type="submit" variant="primary" icon={<MdSave size={16} />} loading={saving}>Save Changes</Button>
              </form>
            </Card>
          )}

          {/* Security */}
          {section === 'security' && (
            <Card className="settings-card animate-fade-in">
              <div className="settings-card-header">
                <MdLock size={20} />
                <h3>Security Settings</h3>
              </div>

              <form onSubmit={submitPass(changePassword)} className="settings-form">
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input type="password" className={`form-input ${passErr.currentPassword ? 'input-error' : ''}`}
                    placeholder="Enter current password"
                    {...regPass('currentPassword', { required: 'Required' })} />
                  {passErr.currentPassword && <span className="form-error">{passErr.currentPassword.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input type="password" className={`form-input ${passErr.newPassword ? 'input-error' : ''}`}
                    placeholder="Min 6 characters"
                    {...regPass('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 chars' } })} />
                  {passErr.newPassword && <span className="form-error">{passErr.newPassword.message}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className={`form-input ${passErr.confirmPassword ? 'input-error' : ''}`}
                    placeholder="Repeat new password"
                    {...regPass('confirmPassword', {
                      required: 'Required',
                      validate: v => v === newPwd || 'Passwords do not match'
                    })} />
                  {passErr.confirmPassword && <span className="form-error">{passErr.confirmPassword.message}</span>}
                </div>
                <Button type="submit" variant="primary" icon={<MdSave size={16} />} loading={saving}>Update Password</Button>
              </form>

              <div className="security-info">
                <h4>Security Tips</h4>
                <ul>
                  <li>Use a strong password with at least 8 characters</li>
                  <li>Include uppercase, lowercase, numbers, and symbols</li>
                  <li>Don't reuse passwords from other sites</li>
                  <li>Enable two-factor authentication when available</li>
                </ul>
              </div>
            </Card>
          )}

          {/* Appearance */}
          {section === 'appearance' && (
            <Card className="settings-card animate-fade-in">
              <div className="settings-card-header">
                <MdPalette size={20} />
                <h3>Appearance</h3>
              </div>

              <div className="appearance-section">
                <h4 className="appearance-label">Theme</h4>
                <div className="theme-options">
                  <button
                    className={`theme-option ${isDark ? 'theme-active' : ''}`}
                    onClick={() => !isDark && toggleTheme()}
                  >
                    <div className="theme-preview dark-preview">
                      <div className="preview-sidebar" />
                      <div className="preview-content">
                        <div className="preview-bar" />
                        <div className="preview-bar short" />
                      </div>
                    </div>
                    <div className="theme-option-label">
                      <MdDarkMode size={16} />
                      Dark Mode
                    </div>
                    {isDark && <span className="theme-check">✓</span>}
                  </button>

                  <button
                    className={`theme-option ${!isDark ? 'theme-active' : ''}`}
                    onClick={() => isDark && toggleTheme()}
                  >
                    <div className="theme-preview light-preview">
                      <div className="preview-sidebar" />
                      <div className="preview-content">
                        <div className="preview-bar" />
                        <div className="preview-bar short" />
                      </div>
                    </div>
                    <div className="theme-option-label">
                      <MdLightMode size={16} />
                      Light Mode
                    </div>
                    {!isDark && <span className="theme-check">✓</span>}
                  </button>
                </div>
              </div>
            </Card>
          )}

          {/* Notifications */}
          {section === 'notifications' && (
            <Card className="settings-card animate-fade-in">
              <div className="settings-card-header">
                <MdNotifications size={20} />
                <h3>Notification Preferences</h3>
              </div>

              <div className="notification-list">
                {[
                  { label: 'Budget Alerts', desc: 'Get notified when you\'re near or over budget', defaultOn: true },
                  { label: 'Recurring Reminders', desc: 'Reminders for upcoming recurring transactions', defaultOn: true },
                  { label: 'Weekly Summary', desc: 'Weekly spending summary every Sunday', defaultOn: false },
                  { label: 'Monthly Report', desc: 'Monthly financial report on the 1st', defaultOn: true },
                  { label: 'Large Transactions', desc: 'Alert for transactions over $500', defaultOn: false },
                ].map((item) => (
                  <NotificationToggle key={item.label} {...item} />
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function NotificationToggle({ label, desc, defaultOn }) {
  const [enabled, setEnabled] = useState(defaultOn)

  return (
    <div className="notif-item">
      <div className="notif-info">
        <p className="notif-label">{label}</p>
        <p className="notif-desc">{desc}</p>
      </div>
      <label className="toggle-switch">
        <input type="checkbox" checked={enabled} onChange={() => setEnabled(!enabled)} />
        <span className="toggle-slider" />
      </label>
    </div>
  )
}
