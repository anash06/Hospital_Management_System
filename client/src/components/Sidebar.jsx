import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FaTachometerAlt, FaUserMd, FaUsers, FaCalendarAlt, FaBuilding,
  FaCreditCard, FaChartBar, FaUser, FaClock, FaBook, FaNotesMedical,
  FaSignOutAlt, FaHospital, FaEnvelope, FaUserCog,
} from 'react-icons/fa'
import api from '../services/api'

const iconMap = {
  dashboard:    FaTachometerAlt,
  doctor:       FaUserMd,
  patients:     FaUsers,
  appointments: FaCalendarAlt,
  departments:  FaBuilding,
  payments:     FaCreditCard,
  reports:      FaChartBar,
  profile:      FaUser,
  schedule:     FaClock,
  book:         FaBook,
  medical:      FaNotesMedical,
  messages:     FaEnvelope,
  staff:        FaUserCog,
}

const roleColors = {
  admin:   'from-blue-900 to-indigo-900',
  doctor:  'from-teal-800 to-green-900',
  patient: 'from-purple-900 to-blue-900',
}

const Sidebar = ({ navItems, open, role }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [unreadMessages, setUnreadMessages] = useState(0)

  // Fetch unread message count for admin
  useEffect(() => {
    if (role !== 'admin') return
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [role])

  const fetchUnread = async () => {
    try {
      const { data } = await api.get('/contact?page=1&limit=1&isRead=false')
      setUnreadMessages(data.unreadCount || 0)
    } catch {}
  }

  const handleLogout = () => { logout(); navigate('/login') }

  if (!open) return null

  return (
    <aside className={`w-64 min-h-screen bg-gradient-to-b ${roleColors[role] || 'from-blue-900 to-indigo-900'} text-white flex flex-col shadow-2xl z-20`}>

      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <FaHospital className="text-white text-xl" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">HMS Hospital</h1>
            <p className="text-white/60 text-xs capitalize">{role} Panel</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <img
            src={user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=ffffff&color=1e40af`}
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover border-2 border-white/30"
          />
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{user?.name}</p>
            <p className="text-white/60 text-xs truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = iconMap[item.icon] || FaTachometerAlt
          const badge = item.icon === 'messages' && unreadMessages > 0 ? unreadMessages : null

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-white/20 text-white shadow-md backdrop-blur-sm'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="text-base flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              {badge && (
                <span className="bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-red-500/20 hover:text-red-300 font-medium text-sm transition-all duration-200"
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
