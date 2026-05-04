import { useEffect, useState } from 'react'
import Sidebar from '../components/layout/Sidebar'
import ReminderPanel from '../components/layout/ReminderPanel'
import CalendarUI from '../components/calendar/CalendarUI'
import AppointmentsListView from '../components/views/AppointmentsListView'
import GroupMeetingsView from '../components/views/GroupMeetingsView'
import RemindersView from '../components/views/RemindersView'
import useCalendarStore from '../store/calendarStore'
import useAuthStore from '../store/authStore'
import useReminderNotification from '../hooks/useReminderNotification'
import ReminderToast from '../components/layout/ReminderToast'

const views = {
  calendar: CalendarUI,
  appointments: AppointmentsListView,
  groupMeetings: GroupMeetingsView,
  reminders: RemindersView,
}

export default function CalendarPage() {
  const { activeView } = useCalendarStore()
  const { user } = useAuthStore()
  const [ready, setReady] = useState(false)
  useReminderNotification()

  useEffect(() => {
    if (user?.calendarId) {
      useCalendarStore.setState({ calendarId: user.calendarId })
    }
    setReady(true)
  }, [user])

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Đang khởi tạo Calendify…</p>
        </div>
      </div>
    )
  }

  const ActiveView = views[activeView] || CalendarUI

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <main className="flex flex-1 overflow-hidden">
        <ActiveView />
        {activeView === 'calendar' && <ReminderPanel />}
      </main>
      <ReminderToast />
    </div>
  )
}
