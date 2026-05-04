import { format } from 'date-fns'

const typeStyles = {
  NORMAL: 'bg-blue-50 border-l-4 border-blue-500 text-blue-900',
  GROUP: 'bg-purple-50 border-l-4 border-purple-500 text-purple-900',
}

export default function EventCard({ appointment, style, onClick }) {
  const { name, startTime, endTime, type } = appointment
  const colorClass = typeStyles[type] || typeStyles.NORMAL

  return (
    <div
      className={`absolute left-1 right-1 rounded px-2 py-1 text-xs overflow-hidden cursor-pointer hover:brightness-95 transition-all shadow-sm ${colorClass}`}
      style={{ top: style.top, height: style.height, zIndex: 10 }}
      title={`${name} — ${format(new Date(startTime), 'HH:mm')} đến ${format(new Date(endTime), 'HH:mm')}`}
      onClick={(e) => { e.stopPropagation(); onClick?.(appointment) }}
    >
      <p className="font-semibold truncate leading-tight">{name}</p>
      <p className="opacity-60 mt-0.5">
        {format(new Date(startTime), 'HH:mm')} – {format(new Date(endTime), 'HH:mm')}
      </p>
    </div>
  )
}
