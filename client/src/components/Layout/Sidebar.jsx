import { NavLink, useNavigate } from 'react-router-dom'
import { 
  MdDashboard, MdReceipt, MdAccountBalance, MdBarChart, 
  MdSettings, MdLogout, MdCategory, MdClose
} from 'react-icons/md'
import useAuthStore from '../../store/useAuthStore'
import useTransactionStore from '../../store/useTransactionStore'
import { authService } from '../../services/authService'
import toast from 'react-hot-toast'
import Logo from '../UI/Logo'
import './Sidebar.css'

const navItems = [
  { to: '/',             icon: MdDashboard,      label: 'Dashboard',    end: true },
  { to: '/transactions', icon: MdReceipt,        label: 'Transactions' },
  { to: '/budget',       icon: MdAccountBalance, label: 'Budget' },
  { to: '/reports',      icon: MdBarChart,       label: 'Reports' },
  { to: '/categories',   icon: MdCategory,       label: 'Categories' },
  { to: '/settings',     icon: MdSettings,       label: 'Settings' },
]

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuthStore()
  const { setTransactions, setBudgets, setCategories } = useTransactionStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await authService.logout()
    } catch (_) {
      // ignore API errors on logout
    }
    logout()
    // Clear all local data
    setTransactions([])
    setBudgets([])
    setCategories([])
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-header">
        <Logo size="md" showText={true} />
        <button className="sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <MdClose size={20} />
        </button>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} />
          ) : (
            <span>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          )}
        </div>
        <div className="user-info">
          <p className="user-name">{user?.name || user?.email?.split('@')[0] || 'Guest'}</p>
          <p className="user-email">{user?.email || 'user@example.com'}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-section-label">Menu</p>
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
            onClick={onClose}
          >
            <Icon size={20} className="nav-icon" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <MdLogout size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}
