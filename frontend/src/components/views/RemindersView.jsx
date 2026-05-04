import { useEffect, useState, useCallback } from 'react'
import { format, addMonths, startOfDay } from 'date-fns'
import { vi } from 'date-fns/locale'
import appointmentService from '../../services/appointmentService'
import reminderService from '../../services/reminderService'
import useCalendarStore from '../../store/calendarStore'
import AppointmentDetailModal from '../appointment/AppointmentDetailModal'

const FILTERS = [
  { key: 'pending', label: 'Chưa nhắc' },
  { key: 'triggered', label: 'Đã nhắc' },
  { key: 'all', label: 'Tất cả' },
]

export default function RemindersView() {
  const { calendarId } = useCalendarStore()
  const [upcoming, setUpcoming] = useState([])
  const [reminderMap, setReminderMap] = useState({})
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('pending')
  const [selectedApt, setSelectedApt] = useState(null)

  const load = useCallback(async () => {
    if (!calendarId) return
    setLoading(true)
    try {
      const from = format(startOfDay(new Date()), "yyyy-MM-dd'T'HH:mm:ss")
      const to = format(addMonths(new Date(), 1), "yyyy-MM-dd'T'HH:mm:ss")
      const [aptsRes, remindersRes] = await Promise.all([
        appointmentService.getByCalendarAndRange(calendarId, from, to),
        reminderService.getByCalendar(calendarId),
      ])
      setUpcoming(aptsRes.data.sort((a, b) => new Date(a.startTime) - new Date(b.startTime)))

      const map = {}
      remindersRes.data.forEach((r) => {
        // Keep the latest reminder per appointment (in case of duplicates)
        if (!map[r.appointmentId] || r.reminderId > map[r.appointmentId].reminderId) {
          map[r.appointmentId] = r
        }
      })
      setReminderMap(map)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [calendarId])

  useEffect(() => { load() }, [load])

  const handleClose = () => {
    setSelectedApt(null)
    load()
  }

  const isEffectivelyTriggered = (apt) => {
    const reminder = reminderMap[apt.id]
    if (!reminder) return false
    if (reminder.triggered) return true
    // Treat as triggered if the reminder time has already passed
    const reminderTime = new Date(apt.startTime).getTime() - reminder.timeBefore * 60 * 1000
    return reminderTime < Date.now()
  }

  // Build display list based on filter
  const displayList = upcoming.filter((apt) => {
    const reminder = reminderMap[apt.id]
    if (filter === 'pending') return reminder && !isEffectivelyTriggered(apt)
    if (filter === 'triggered') return reminder && isEffectivelyTriggered(apt)
    return true // 'all'
  })

  const pendingCount = upcoming.filter((apt) => {
    const r = reminderMap[apt.id]
    return r && !isEffectivelyTriggered(apt)
  }).length

  const triggeredCount = upcoming.filter((apt) => reminderMap[apt.id] && isEffectivelyTriggered(apt)).length

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="font-semibold text-gray-800">Nhắc nhở</h2>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {displayList.length}
          </span>
        </div>
        <div className="flex gap-1">
          {FILTERS.map((f) => {
            const count = f.key === 'pending' ? pendingCount : f.key === 'triggered' ? triggeredCount : upcoming.length
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                  filter === f.key
                    ? 'bg-amber-100 text-amber-700'
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                }`}
              >
                {f.label}
                <span className={`rounded-full px-1.5 text-xs ${filter === f.key ? 'bg-amber-200 text-amber-800' : 'bg-gray-100 text-gray-400'}`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Đang tải…</div>
        ) : displayList.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-3xl mb-2">🔔</p>
            <p className="text-gray-400">
              {filter === 'triggered'
                ? 'Chưa có nhắc nhở nào đã gửi'
                : filter === 'pending'
                ? 'Không có nhắc nhở nào đang chờ'
                : 'Không có lịch hẹn sắp tới'}
            </p>
          </div>
        ) : (
          displayList.map((apt) => {
            const reminder = reminderMap[apt.id]
            const isTriggered = isEffectivelyTriggered(apt)
            return (
              <div
                key={apt.id}
                className={`bg-white border rounded-xl p-4 flex items-center gap-3 transition-all ${
                  isTriggered
                    ? 'border-gray-100 opacity-60 hover:opacity-80'
                    : reminder
                    ? 'border-green-200 hover:border-green-300 hover:shadow-sm'
                    : 'border-gray-100 hover:border-amber-200 hover:shadow-sm'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                    isTriggered ? 'bg-gray-100' : reminder ? 'bg-green-100' : 'bg-amber-50'
                  }`}
                >
                  🔔
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{apt.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {format(new Date(apt.startTime), "EEEE, d 'tháng' M — HH:mm", { locale: vi })}
                  </p>
                  {reminder ? (
                    <>
                      <p className={`text-xs mt-0.5 font-medium ${isTriggered ? 'text-gray-400' : 'text-green-600'}`}>
                        {isTriggered ? `Đã nhắc (${reminder.timeBefore} phút trước)` : `Nhắc trước ${reminder.timeBefore} phút`}
                      </p>
                      {reminder.message && (
                        <p className="text-xs text-gray-500 mt-0.5 italic truncate">
                          💬 {reminder.message}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-gray-400 mt-0.5">Chưa đặt nhắc nhở</p>
                  )}
                </div>
                {!isTriggered && (
                  <button
                    onClick={() => setSelectedApt(apt)}
                    className={`text-xs px-3 py-1.5 rounded-lg shrink-0 font-medium transition-colors ${
                      reminder
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                    }`}
                  >
                    {reminder ? '✏️ Sửa' : '+ Thêm'}
                  </button>
                )}
              </div>
            )
          })
        )}
      </div>

      {selectedApt && (
        <AppointmentDetailModal appointment={selectedApt} onClose={handleClose} />
      )}
    </div>
  )
}
