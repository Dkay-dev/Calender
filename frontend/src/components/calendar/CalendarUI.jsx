import { useEffect } from 'react'
import { addDays, format } from 'date-fns'
import { vi } from 'date-fns/locale'
import WeekView from './WeekView'
import AddAppointmentModal from '../appointment/AddAppointmentModal'
import useCalendarStore from '../../store/calendarStore'

export default function CalendarUI() {
  const {
    currentWeekStart, nextWeek, prevWeek, goToToday,
    isModalOpen, closeModal, fetchAppointments, calendarId,
  } = useCalendarStore()

  useEffect(() => {
    if (calendarId) {
      fetchAppointments(currentWeekStart, addDays(currentWeekStart, 7))
    }
  }, [currentWeekStart, calendarId])

  const weekEnd = addDays(currentWeekStart, 6)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 bg-white shrink-0">
        <button
          onClick={goToToday}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 font-medium transition-colors"
        >
          Hôm nay
        </button>

        <div className="flex items-center">
          <button
            onClick={prevWeek}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 text-lg transition-colors"
          >
            ‹
          </button>
          <button
            onClick={nextWeek}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 text-lg transition-colors"
          >
            ›
          </button>
        </div>

        <h2 className="font-semibold text-gray-800 text-sm">
          {format(currentWeekStart, "d 'tháng' M", { locale: vi })}
          {' – '}
          {format(weekEnd, "d 'tháng' M, yyyy", { locale: vi })}
        </h2>

        <div className="ml-auto">
          <button
            onClick={() => useCalendarStore.getState().openModal(new Date())}
            className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-red-600 transition-colors"
          >
            <span className="text-base leading-none">+</span>
            Thêm lịch
          </button>
        </div>
      </div>

      <WeekView weekStart={currentWeekStart} />

      {isModalOpen && <AddAppointmentModal onClose={closeModal} />}
    </div>
  )
}
