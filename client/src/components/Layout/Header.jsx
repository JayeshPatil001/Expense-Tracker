import { MdMenu, MdLightMode, MdDarkMode, MdNotifications, MdSearch } from 'react-icons/md'
import { useLocation } from 'react-router-dom'
import useThemeStore from '../../store/useThemeStore'
import './Header.css'

const pageTitles = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/budget': 'Budget',
  '/reports': 'Reports',
  '/categories': 'Categories',
  '/recurring': 'Recurring',
  '/settings': 'Settings',
}

export default function Header({ onMenuClick }) {
  const { isDark, toggleTheme } = useThemeStore()
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'ExpenseIQ'

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <MdMenu size={22} />
        </button>
        <div>
          <h1 className="header-title">{title}</h1>
          <p className="header-subtitle">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <div className="header-right">
        <button
          className="header-icon-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}
        </button>
        <button className="header-icon-btn" aria-label="Notifications">
          <MdNotifications size={20} />
          <span className="notification-dot" />
        </button>
      </div>
    </header>
  )
}
