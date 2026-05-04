import { useEffect, useRef } from 'react'
import useCalendarStore from '../../store/calendarStore'

export default function ReminderToast() {
  const { reminderToasts, removeReminderToast } = useCalendarStore()
  const timers = useRef({})

  useEffect(() => {
    reminderToasts.forEach((toast) => {
      if (!timers.current[toast.id]) {
        timers.current[toast.id] = setTimeout(() => {
          removeReminderToast(toast.id)
          delete timers.current[toast.id]
        }, 9000)
      }
    })
  }, [reminderToasts, removeReminderToast])

  if (reminderToasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80 pointer-events-none">
      {reminderToasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-white border border-amber-200 rounded-2xl shadow-xl p-4 flex items-start gap-3 pointer-events-auto"
        >
          <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center text-lg shrink-0">
            🔔
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-800 text-sm leading-snug">{toast.appointmentName}</p>
            {toast.message && (
              <p className="text-xs text-gray-600 mt-0.5 italic">{toast.message}</p>
            )}
            <p className="text-xs text-amber-600 font-medium mt-1">
              Nhắc trước {toast.timeBefore} phút
            </p>
          </div>
          <button
            onClick={() => removeReminderToast(toast.id)}
            className="text-gray-300 hover:text-gray-500 shrink-0 text-sm leading-none mt-0.5"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
