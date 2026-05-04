import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import appointmentService from '../../services/appointmentService'
import useCalendarStore from '../../store/calendarStore'
import ReminderDialog from './ReminderDialog'

const toLocalInput = (dt) => format(new Date(dt), "yyyy-MM-dd'T'HH:mm")

const inputCls =
  'w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 transition-shadow'

const typeLabels = { NORMAL: 'Lịch hẹn thường', GROUP: 'Họp nhóm' }
const typeBadge = {
  NORMAL: 'bg-blue-100 text-blue-700',
  GROUP: 'bg-purple-100 text-purple-700',
}

export default function AppointmentDetailModal({ appointment, onClose }) {
  const { removeAppointment, updateAppointment } = useCalendarStore()

  const [mode, setMode] = useState('view') // view | edit | confirmDelete | reminder
  const [form, setForm] = useState({
    name: appointment.name,
    location: appointment.location || '',
    startTime: toLocalInput(appointment.startTime),
    endTime: toLocalInput(appointment.endTime),
    type: appointment.type,
    maxCapacity: appointment.maxCapacity || 10,
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [existingReminder, setExistingReminder] = useState(null)
  const [reminderError, setReminderError] = useState(null)

  // Load existing reminder when switching to reminder mode
  useEffect(() => {
    if (mode !== 'reminder') return
    appointmentService.getReminders(appointment.id)
      .then((res) => {
        if (res.data.length > 0) setExistingReminder(res.data[0])
      })
      .catch(() => {})
  }, [mode])

  const validate = (f) => {
    const errs = {}
    if (!f.name.trim()) errs.name = 'Tên không được để trống'
    if (f.startTime && f.endTime && new Date(f.endTime) <= new Date(f.startTime)) {
      errs.endTime = 'Thời gian kết thúc phải sau bắt đầu'
    }
    return errs
  }

  const handleChange = (e) => {
    const updated = { ...form, [e.target.name]: e.target.value }
    setForm(updated)
    setErrors(validate(updated))
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2000)
  }

  const handleSave = async () => {
    const errs = validate(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setLoading(true)
    try {
      const res = await appointmentService.update(appointment.id, {
        ...form,
        calendarId: appointment.calendarId,
        maxCapacity: form.type === 'GROUP' ? Number(form.maxCapacity) : undefined,
      })
      updateAppointment(res.data)
      showToast('Cập nhật thành công ✓')
      setTimeout(() => onClose(), 2000)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    try {
      await appointmentService.delete(appointment.id)
      removeAppointment(appointment.id)
      onClose()
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReminderConfirm = async (data) => {
    setReminderError(null)
    try {
      await appointmentService.addReminder(appointment.id, data)
      setMode('view')
      showToast('Đã lưu nhắc nhở ✓')
    } catch (err) {
      console.error('Reminder save failed:', err.response?.status, err.response?.data)
      setReminderError(
        err.response?.data?.message || err.response?.data?.error || 'Không thể lưu nhắc nhở, thử lại sau.'
      )
    }
  }

  const openReminderMode = () => {
    setExistingReminder(null)
    setReminderError(null)
    setMode('reminder')
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">
              {mode === 'edit' ? 'Chỉnh sửa lịch hẹn' : 'Chi tiết lịch hẹn'}
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 text-xl transition-colors"
            >
              ×
            </button>
          </div>

          {/* View mode */}
          {mode === 'view' && (
            <div className="px-6 py-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-lg text-gray-900 leading-tight">{appointment.name}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${typeBadge[appointment.type] || typeBadge.NORMAL}`}>
                  {typeLabels[appointment.type] || appointment.type}
                </span>
              </div>

              {appointment.location && (
                <p className="text-sm text-gray-500 flex items-center gap-1.5">
                  <span>📍</span> {appointment.location}
                </p>
              )}

              <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Bắt đầu:</span>{' '}
                  {format(new Date(appointment.startTime), 'HH:mm — dd/MM/yyyy')}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Kết thúc:</span>{' '}
                  {format(new Date(appointment.endTime), 'HH:mm — dd/MM/yyyy')}
                </p>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setMode('edit')}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  ✏️ Sửa
                </button>
                <button
                  onClick={openReminderMode}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-blue-200 text-blue-700 text-sm font-medium hover:bg-blue-50 transition-colors"
                >
                  🔔 Nhắc nhở
                </button>
                <button
                  onClick={() => setMode('confirmDelete')}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors"
                >
                  🗑️ Xóa
                </button>
              </div>
            </div>
          )}

          {/* Edit mode */}
          {mode === 'edit' && (
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Tên <span className="text-accent">*</span>
                </label>
                <input name="name" value={form.name} onChange={handleChange} className={inputCls} />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Địa điểm
                </label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="Tùy chọn"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    Bắt đầu
                  </label>
                  <input
                    type="datetime-local"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    Kết thúc
                  </label>
                  <input
                    type="datetime-local"
                    name="endTime"
                    value={form.endTime}
                    onChange={handleChange}
                    className={inputCls}
                  />
                  {errors.endTime && <p className="text-xs text-red-500 mt-1">{errors.endTime}</p>}
                </div>
              </div>

              {form.type === 'GROUP' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                    Số người tối đa
                  </label>
                  <input
                    type="number"
                    name="maxCapacity"
                    value={form.maxCapacity}
                    onChange={handleChange}
                    min={1}
                    className={inputCls}
                  />
                </div>
              )}

              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setMode('view')}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Đang lưu…' : 'Lưu thay đổi'}
                </button>
              </div>
            </div>
          )}

          {/* Confirm delete mode */}
          {mode === 'confirmDelete' && (
            <div className="px-6 py-8 text-center space-y-4">
              <p className="text-4xl">🗑️</p>
              <p className="text-gray-700 font-medium">Bạn có chắc muốn xóa lịch hẹn này?</p>
              <p className="text-sm text-gray-400 italic">"{appointment.name}"</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setMode('view')}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Đang xóa…' : 'Xác nhận xóa'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {mode === 'reminder' && (
        <ReminderDialog
          initialTimeBefore={existingReminder?.timeBefore ?? 15}
          initialMessage={existingReminder?.message ?? ''}
          onConfirm={handleReminderConfirm}
          onSkip={() => setMode('view')}
          error={reminderError}
        />
      )}

      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-xl text-sm font-semibold z-50">
          {toast}
        </div>
      )}
    </>
  )
}
