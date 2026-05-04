import { useEffect, useRef, useState } from 'react'
import { addDays, format, isSameDay, isToday, getHours, getMinutes } from 'date-fns'
import { vi } from 'date-fns/locale'
import EventCard from './EventCard'
import useCalendarStore from '../../store/calendarStore'
import AppointmentDetailModal from '../appointment/AppointmentDetailModal'

const START_HOUR = 0
const END_HOUR = 24
const HOUR_HEIGHT = 56

export default function WeekView({ weekStart }) {
  const { appointments, openModal } = useCalendarStore()
  const [now, setNow] = useState(new Date())
  const [selectedApt, setSelectedApt] = useState(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!scrollRef.current) return
    const h = getHours(new Date())
    const scrollToHour = Math.max(h - 1, 6)
    scrollRef.current.scrollTop = scrollToHour * HOUR_HEIGHT
  }, [])

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const hours = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)

  const getEventStyle = (apt) => {
    const start = new Date(apt.startTime)
    const end = new Date(apt.endTime)
    const startMin = (getHours(start) - START_HOUR) * 60 + getMinutes(start)
    const endMin = (getHours(end) - START_HOUR) * 60 + getMinutes(end)
    return {
      top: (startMin / 60) * HOUR_HEIGHT,
      height: Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 22),
    }
  }

  const timeLineTop = (() => {
    const h = getHours(now), m = getMinutes(now)
    if (h < START_HOUR || h >= END_HOUR) return null
    return ((h - START_HOUR) * 60 + m) / 60 * HOUR_HEIGHT
  })()

  const handleSlotClick = (day, hour) => {
    const d = new Date(day)
    d.setHours(hour, 0, 0, 0)
    openModal(d)
  }

  const totalHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT

  return (
    <>
    <div className="flex flex-col flex-1 overflow-hidden bg-white">
      {/* Day header row */}
      <div className="flex border-b border-gray-100 shrink-0">
        <div className="w-14 shrink-0" />
        {days.map((day) => (
          <div
            key={day.toISOString()}
            className={`flex-1 text-center py-2 border-l border-gray-100 ${isToday(day) ? 'text-accent' : 'text-gray-500'}`}
          >
            <p className="text-[10px] font-semibold uppercase tracking-wider">
              {format(day, 'EEE', { locale: vi })}
            </p>
            <div className={`text-base font-bold mt-0.5 w-8 h-8 mx-auto flex items-center justify-center rounded-full
              ${isToday(day) ? 'bg-accent text-white' : ''}`}>
              {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      {/* Scrollable grid */}
      <div ref={scrollRef} className="flex flex-1 overflow-y-auto">
        {/* Hour labels */}
        <div className="w-14 shrink-0" style={{ height: totalHeight }}>
          {hours.map((h) => (
            <div key={h} className="relative border-t border-gray-50" style={{ height: HOUR_HEIGHT }}>
              <span className="absolute -top-2.5 right-2 text-[10px] text-gray-400 select-none">
                {String(h).padStart(2, '0')}:00
              </span>
            </div>
          ))}
        </div>

        {/* Day columns */}
        {days.map((day) => {
          const dayApts = appointments.filter((a) => isSameDay(new Date(a.startTime), day))
          return (
            <div
              key={day.toISOString()}
              className="flex-1 border-l border-gray-100 relative"
              style={{ height: totalHeight }}
            >
              {hours.map((h) => (
                <div
                  key={h}
                  className="border-t border-gray-50 hover:bg-blue-50/50 cursor-pointer transition-colors"
                  style={{ height: HOUR_HEIGHT }}
                  onClick={() => handleSlotClick(day, h)}
                />
              ))}

              {dayApts.map((apt) => (
                <EventCard
                  key={apt.id}
                  appointment={apt}
                  style={getEventStyle(apt)}
                  onClick={setSelectedApt}
                />
              ))}

              {isToday(day) && timeLineTop !== null && (
                <div
                  className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
                  style={{ top: timeLineTop }}
                >
                  <div className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                  <div className="flex-1 border-t border-red-300" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>

    {selectedApt && (
      <AppointmentDetailModal
        appointment={selectedApt}
        onClose={() => setSelectedApt(null)}
      />
    )}
    </>
  )
}
