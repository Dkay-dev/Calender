import { useEffect, useState } from 'react'
import { format, subMonths, addMonths, isToday, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'
import appointmentService from '../../services/appointmentService'
import useCalendarStore from '../../store/calendarStore'
import AppointmentDetailModal from '../appointment/AppointmentDetailModal'

const FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'upcoming', label: 'Sắp tới' },
  { key: 'past', label: 'Đã qua' },
]

function groupByDate(apts) {
  const map = {}
  apts.forEach((apt) => {
    const key = format(new Date(apt.startTime), 'yyyy-MM-dd')
    if (!map[key]) map[key] = []
    map[key].push(apt)
  })
  return Object.entries(map)
}

function DateHeader({ dateStr }) {
  const date = parseISO(dateStr)
  const today = isToday(date)
  return (
    <div className="flex items-center gap-2 pt-4 pb-1 first:pt-0 sticky top-0 bg-gray-50 z-10">
      <span className={`text-xs font-semibold capitalize ${today ? 'text-purple-600' : 'text-gray-400'}`}>
        {today ? 'Hôm nay — ' : ''}{format(date, "EEEE, d 'tháng' M", { locale: vi })}
      </span>
      <div className="flex-1 h-px bg-gray-100" />
    </div>
  )
}

export default function GroupMeetingsView() {
  const { calendarId } = useCalendarStore()
  const [allMeetings, setAllMeetings] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedApt, setSelectedApt] = useState(null)

  const load = async () => {
    if (!calendarId) return
    setLoading(true)
    try {
      const from = format(subMonths(new Date(), 3), "yyyy-MM-dd'T'HH:mm:ss")
      const to = format(addMonths(new Date(), 6), "yyyy-MM-dd'T'HH:mm:ss")
      const res = await appointmentService.getByCalendarAndRange(calendarId, from, to)
      setAllMeetings(res.data.filter((a) => a.type === 'GROUP'))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [calendarId])

  const now = new Date()
  const filtered = allMeetings
    .filter((a) => {
      const matchSearch =
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        (a.location || '').toLowerCase().includes(search.toLowerCase())
      const isPast = new Date(a.startTime) < now
      if (filter === 'upcoming') return matchSearch && !isPast
      if (filter === 'past') return matchSearch && isPast
      return matchSearch
    })
    .sort((a, b) =>
      filter === 'past'
        ? new Date(b.startTime) - new Date(a.startTime)
        : new Date(a.startTime) - new Date(b.startTime)
    )

  const groups = groupByDate(filtered)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-3 mb-2">
          <h2 className="font-semibold text-gray-800">Họp nhóm</h2>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {filtered.length}
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, địa điểm…"
            className="ml-auto border border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-200 w-56"
          />
        </div>
        <div className="flex gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                filter === f.key
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {loading ? (
          <div className="text-center py-16 text-gray-400">Đang tải…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-3xl mb-2">👥</p>
            <p className="text-gray-400">
              {search ? 'Không tìm thấy kết quả' : 'Chưa có buổi họp nhóm nào'}
            </p>
            {!search && (
              <p className="text-xs text-gray-300 mt-1">
                Tạo lịch hẹn loại "Group Meeting" để xem ở đây
              </p>
            )}
          </div>
        ) : (
          groups.map(([dateStr, apts]) => (
            <div key={dateStr}>
              <DateHeader dateStr={dateStr} />
              <div className="space-y-2 mb-2">
                {apts.map((apt) => {
                  const isPast = new Date(apt.startTime) < now
                  return (
                    <div
                      key={apt.id}
                      onClick={() => setSelectedApt(apt)}
                      className={`bg-white border rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:shadow-sm transition-all ${
                        isPast
                          ? 'border-gray-100 opacity-60 hover:border-gray-200'
                          : 'border-purple-100 hover:border-purple-300'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-xl shrink-0">
                        👥
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-medium text-gray-900 truncate">{apt.name}</p>
                          {isPast && (
                            <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded shrink-0">
                              Đã qua
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          {format(new Date(apt.startTime), 'HH:mm', { locale: vi })}
                          {' → '}
                          {format(new Date(apt.endTime), 'HH:mm')}
                        </p>
                        {apt.location && (
                          <p className="text-xs text-gray-400 mt-0.5">📍 {apt.location}</p>
                        )}
                      </div>
                      <span className="text-gray-300 text-lg shrink-0">›</span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {selectedApt && (
        <AppointmentDetailModal
          appointment={selectedApt}
          onClose={() => { setSelectedApt(null); load() }}
        />
      )}
    </div>
  )
}
