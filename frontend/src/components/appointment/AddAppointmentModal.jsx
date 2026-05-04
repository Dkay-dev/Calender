import { useState, useRef } from 'react'
import { format, addHours } from 'date-fns'
import appointmentService from '../../services/appointmentService'
import groupMeetingService from '../../services/groupMeetingService'
import useCalendarStore from '../../store/calendarStore'
import ConflictDialog from './ConflictDialog'
import GroupMeetingDialog from './GroupMeetingDialog'
import ReminderDialog from './ReminderDialog'

const toLocalInput = (date) => format(date, "yyyy-MM-dd'T'HH:mm")

function buildInitialForm(selectedDate) {
  const start = selectedDate ?? new Date()
  return {
    name: '',
    location: '',
    startTime: toLocalInput(start),
    endTime: toLocalInput(addHours(start, 1)),
    type: 'NORMAL',
    maxCapacity: 10,
  }
}

const inputCls =
  'w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 transition-shadow'

export default function AddAppointmentModal({ onClose }) {
  const { selectedDate, calendarId, fetchAppointments, currentWeekStart } = useCalendarStore()

  const [form, setForm] = useState(() => buildInitialForm(selectedDate))
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState('form') // form | conflict | groupMeeting | reminder
  const [savedId, setSavedId] = useState(null)
  const savedIdRef = useRef(null)
  const [foundMeeting, setFoundMeeting] = useState(null)
  const [toast, setToast] = useState(null)
  const [reminderError, setReminderError] = useState(null)
  const [joinError, setJoinError] = useState(null)

  const validate = (f) => {
    const errs = {}
    if (!f.name.trim()) errs.name = 'Tên không được để trống'
    if (!f.startTime) errs.startTime = 'Vui lòng chọn thời gian bắt đầu'
    if (!f.endTime) errs.endTime = 'Vui lòng chọn thời gian kết thúc'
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

  const buildPayload = () => ({
    ...form,
    calendarId,
    maxCapacity: form.type === 'GROUP' ? Number(form.maxCapacity) : undefined,
  })

  const doSave = async (strategy) => {
    setLoading(true)
    try {
      const res = await appointmentService.create(buildPayload(), strategy)
      return res.data
    } finally {
      setLoading(false)
    }
  }

  const refreshAndClose = async (msg = 'Lưu lịch hẹn thành công ✓') => {
    const { addDays } = await import('date-fns')
    await fetchAppointments(currentWeekStart, addDays(currentWeekStart, 7))
    setToast(msg)
    setTimeout(() => { setToast(null); onClose() }, 1800)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    try {
      // Check for existing group meeting BEFORE saving to avoid false positives
      if (form.type === 'GROUP') {
        const durationMin = (new Date(form.endTime) - new Date(form.startTime)) / 60_000
        try {
          // Fix ❶: truyền startTime để tìm đúng meeting theo ngày/giờ
          const check = await groupMeetingService.check(calendarId, form.name, durationMin, form.startTime)
          if (check.data.found) {
            setFoundMeeting(check.data)
            setStep('groupMeeting')
            return
          }
        } catch { /* group meeting check non-critical */ }
      }

      const saved = await doSave('SKIP')
      savedIdRef.current = saved.id
      setSavedId(saved.id)
      setStep('reminder')
    } catch (err) {
      if (err.response?.status === 409) {
        setStep('conflict')
      } else {
        console.error(err)
      }
    }
  }

  const handleCreateSeparate = async () => {
    try {
      const saved = await doSave('SKIP')
      savedIdRef.current = saved.id
      setSavedId(saved.id)
      setStep('reminder')
    } catch (err) {
      if (err.response?.status === 409) {
        setStep('conflict')
      } else {
        console.error(err)
      }
    }
  }

  const handleReplace = async () => {
    try {
      const saved = await doSave('REPLACE')
      savedIdRef.current = saved.id
      setSavedId(saved.id)
      setStep('reminder')
    } catch (err) {
      console.error(err)
    }
  }

  // Fix ❶: hiển thị lỗi rõ ràng khi join thất bại thay vì bỏ qua
  const handleJoin = async () => {
    setJoinError(null)
    try {
      const res = await groupMeetingService.join(foundMeeting.meetingId)
      const copyId = res.data?.appointmentId ?? foundMeeting.meetingId
      savedIdRef.current = copyId
      setSavedId(copyId)
      setStep('reminder')
    } catch (err) {
      setJoinError(err.response?.data?.message || 'Không thể tham gia cuộc họp, vui lòng thử lại')
    }
  }

  const handleReminderConfirm = async (data) => {
    const id = savedIdRef.current ?? savedId
    if (!id) {
      setReminderError('Không thể lưu nhắc nhở: ID lịch hẹn không hợp lệ. Vui lòng thử lại.')
      return
    }
    try {
      await appointmentService.addReminder(id, data)
    } catch (err) {
      console.error('Lưu reminder thất bại:', err.response?.status, err.response?.data)
      setReminderError('Không thể lưu nhắc nhở. Bạn có thể đặt lại trong trang Nhắc nhở.')
      return
    }
    await refreshAndClose()
  }

  return (
    <>
      {/* Main modal */}
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Thêm lịch hẹn</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 text-xl transition-colors"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                Tên <span className="text-accent">*</span>
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className={inputCls}
                placeholder="Tên lịch hẹn"
              />
              {errors.name && (
                <p className="text-xs text-red-500 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                Địa điểm
              </label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                className={inputCls}
                placeholder="Địa điểm (tùy chọn)"
              />
            </div>

            {/* Times */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Bắt đầu <span className="text-accent">*</span>
                </label>
                <input
                  type="datetime-local"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  className={inputCls}
                />
                {errors.startTime && (
                  <p className="text-xs text-red-500 mt-1">{errors.startTime}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  Kết thúc <span className="text-accent">*</span>
                </label>
                <input
                  type="datetime-local"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  className={inputCls}
                />
                {errors.endTime && (
                  <p className="text-xs text-red-500 mt-1">{errors.endTime}</p>
                )}
              </div>
            </div>

            {/* Type */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                Loại lịch
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className={inputCls}
              >
                <option value="NORMAL">Lịch hẹn thường</option>
                <option value="GROUP">Group Meeting</option>
              </select>
            </div>

            {/* Max capacity (GROUP only) */}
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

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {loading ? 'Đang lưu…' : 'Lưu lịch hẹn'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Fix ❹: Bỏ qua → quay lại form giữ nguyên dữ liệu, không đóng modal */}
      {step === 'conflict' && (
        <ConflictDialog onSkip={() => setStep('form')} onReplace={handleReplace} />
      )}

      {step === 'groupMeeting' && foundMeeting && (
        <GroupMeetingDialog
          meeting={foundMeeting}
          onJoin={handleJoin}
          onCreateSeparate={handleCreateSeparate}
          onClose={onClose}
          error={joinError}
        />
      )}

      {step === 'reminder' && (
        <ReminderDialog
          onConfirm={handleReminderConfirm}
          onSkip={refreshAndClose}
          error={reminderError}
        />
      )}

      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-xl text-sm font-semibold z-50 animate-bounce">
          {toast}
        </div>
      )}
    </>
  )
}
