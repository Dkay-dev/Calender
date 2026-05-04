import api from './api'

// datetime-local cho về "yyyy-MM-ddTHH:mm" (16 ký tự), backend cần giây
const toApiDateTime = (s) => (s && s.length === 16 ? s + ':00' : s)

const groupMeetingService = {
  // Fix ❶: thêm startTime để tìm đúng meeting theo ngày/giờ, không chỉ tên + thời lượng
  check: (calendarId, name, duration, startTime) =>
    api.get('/meetings/check', {
      params: { calendarId, name, duration, startTime: toApiDateTime(startTime) },
    }),

  join: (meetingId) =>
    api.post(`/meetings/${meetingId}/join`),
}

export default groupMeetingService
