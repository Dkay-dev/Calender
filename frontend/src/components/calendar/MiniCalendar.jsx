import { useState, useEffect } from 'react'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, isToday, isSameDay,
  addMonths, subMonths,
} from 'date-fns'
import { vi } from 'date-fns/locale'
import appointmentService from '../../services/appointmentService'
import useCalendarStore from '../../store/calendarStore'

export default function MiniCalendar({ selectedDate, onDateClick }) {
  const { calendarId } = useCalendarStore()
  const [viewMonth, setViewMonth] = useState(new Date())
  const [monthApts, setMonthApts] = useState([])

  useEffect(() => {
    if (!calendarId) return
    const from = format(startOfMonth(viewMonth), "yyyy-MM-dd'T'HH:mm:ss")
    const to = format(endOfMonth(viewMonth), "yyyy-MM-dd'T'HH:mm:ss")
    appointmentService.getByCalendarAndRange(calendarId, from, to)
      .then((res) => setMonthApts(res.data))
      .catch(() => {})
  }, [viewMonth, calendarId])

  const hasEvent = (day) => monthApts.some((a) => isSameDay(new Date(a.startTime), day))

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 }),
  })

  return (
    <div className="px-3 py-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setViewMonth(subMonths(viewMonth, 1))}
          className="text-gray-400 hover:text-white w-6 h-6 flex items-center justify-center rounded transition-colors"
        >
          ‹
        </button>
        <span className="text-white text-xs font-semibold">
          {format(viewMonth, 'MMM yyyy', { locale: vi })}
        </span>
        <button
          onClick={() => setViewMonth(addMonths(viewMonth, 1))}
          className="text-gray-400 hover:text-white w-6 h-6 flex items-center justify-center rounded transition-colors"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 text-center mb-1">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
          <div key={d} className="text-gray-500 text-[10px] py-0.5">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 text-center gap-y-0.5">
        {days.map((day) => (
          <button
            key={day.toISOString()}
            onClick={() => onDateClick(day)}
            className={`
              relative text-[11px] rounded-full w-6 h-6 mx-auto flex items-center justify-center transition-colors
              ${!isSameMonth(day, viewMonth) ? 'text-gray-600' : 'text-gray-300 hover:bg-white/10'}
              ${isToday(day) ? '!bg-accent !text-white font-bold' : ''}
              ${selectedDate && isSameDay(day, selectedDate) && !isToday(day) ? 'bg-gray-600 text-white' : ''}
            `}
          >
            {format(day, 'd')}
            {hasEvent(day) && !isToday(day) && (
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
