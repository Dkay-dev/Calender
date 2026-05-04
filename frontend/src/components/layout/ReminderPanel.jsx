import { format, isToday, isSameDay } from 'date-fns'
import { vi } from 'date-fns/locale'
import useCalendarStore from '../../store/calendarStore'

const typeColors = {
  NORMAL: 'bg-blue-50 border-blue-100',
  GROUP: 'bg-purple-50 border-purple-100',
}

export default function ReminderPanel() {
  const { appointments, focusedDate } = useCalendarStore()
  const date = focusedDate ?? new Date()
  const isFocusedToday = isToday(date)

  const dayApts = appointments
    .filter((a) => isSameDay(new Date(a.startTime), date))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))

  return (
    <aside className="w-60 bg-white border-l border-gray-100 flex flex-col shrink-0">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-800 text-sm">
          {isFocusedToday ? 'Hôm nay' : format(date, 'd MMMM', { locale: vi })}
        </h2>
        <p className="text-xs text-gray-400 mt-0.5 capitalize">
          {format(date, 'EEEE, d MMMM', { locale: vi })}
        </p>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
          {isFocusedToday ? 'Sắp tới' : 'Lịch hẹn'}
        </p>

        {dayApts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-2xl mb-2">✨</p>
            <p className="text-sm text-gray-400">
              {isFocusedToday ? 'Không có lịch hôm nay' : 'Không có lịch ngày này'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {dayApts.map((apt) => (
              <div
                key={apt.id}
                className={`p-3 rounded-xl border ${typeColors[apt.type] || typeColors.NORMAL}`}
              >
                <p className="text-sm font-medium text-gray-800 truncate">{apt.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {format(new Date(apt.startTime), 'HH:mm')}
                  {' – '}
                  {format(new Date(apt.endTime), 'HH:mm')}
                </p>
                {apt.location && (
                  <p className="text-xs text-gray-400 mt-0.5 truncate">
                    📍 {apt.location}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100">
        <p className="text-xs text-gray-400 text-center">
          {dayApts.length} lịch hẹn {isFocusedToday ? 'hôm nay' : 'ngày này'}
        </p>
      </div>
    </aside>
  )
}
