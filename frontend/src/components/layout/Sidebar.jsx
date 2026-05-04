import { startOfWeek } from 'date-fns'
import { useNavigate } from 'react-router-dom'
import MiniCalendar from '../calendar/MiniCalendar'
import useCalendarStore from '../../store/calendarStore'
import useAuthStore from '../../store/authStore'

const navItems = [
  { label: 'Tổng quan', icon: '⊞', view: 'calendar' },
  { label: 'Lịch hẹn', icon: '📅', view: 'appointments' },
  { label: 'Họp nhóm', icon: '👥', view: 'groupMeetings' },
  { label: 'Nhắc nhở', icon: '🔔', view: 'reminders' },
]

export default function Sidebar() {
  const { selectedDate, activeView, setActiveView } = useCalendarStore()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const handleDateClick = (date) => {
    useCalendarStore.setState({
      currentWeekStart: startOfWeek(date, { weekStartsOn: 1 }),
      focusedDate: date,
      activeView: 'calendar',
    })
  }

  return (
    <aside className="w-56 bg-navy flex flex-col h-full shrink-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <h1 className="text-accent font-bold text-xl tracking-tight">Calendify</h1>
      </div>

      {/* Nav */}
      <nav className="px-3 py-4 space-y-0.5">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => setActiveView(item.view)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors
              ${activeView === item.view
                ? 'bg-white/10 text-white font-medium'
                : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'}`}
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Mini Calendar */}
      <div className="mt-auto border-t border-white/10">
        <MiniCalendar selectedDate={selectedDate} onDateClick={handleDateClick} />
      </div>

      {/* User card */}
      <div className="px-4 py-3 border-t border-white/10 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white text-sm font-bold shrink-0">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-white text-sm font-medium truncate">{user?.name || 'Người dùng'}</p>
          <p className="text-gray-400 text-xs truncate">{user?.email || ''}</p>
        </div>
        <button
          onClick={handleLogout}
          title="Đăng xuất"
          className="text-gray-400 hover:text-white transition-colors shrink-0 text-base"
        >
          ⏻
        </button>
      </div>
    </aside>
  )
}
